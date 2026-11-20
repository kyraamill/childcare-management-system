package childmanagement;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.URLDecoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * HTTP + JSON layer between the React front end and ChildManagementMain.
 *
 * Every route lives under /api. The front end calls these through src/api/ (fetch), and
 * Vite's dev server forwards /api/* to this server (see vite.config.js).
 *
 * Run:  java -cp "out;lib/mysql-connector-j.jar" childmanagement.ApiServer
 * Port: -Dapi.port=8080 (default 8080). Database settings: see Database.java.
 */
public class ApiServer {

    @FunctionalInterface
    private interface Route {
        Object handle(Request req) throws Exception;
    }

    /** Parsed request: query-string values and JSON body values. */
    private record Request(Map<String, String> query, Map<String, Object> body) {
        String query(String name) {
            String v = query.get(name);
            if (v == null || v.isBlank()) throw new IllegalArgumentException("Missing query parameter: " + name);
            return v;
        }

        String optionalQuery(String name) {
            String v = query.get(name);
            return (v == null || v.isBlank()) ? null : v;
        }

        String str(String name) {
            String v = optionalStr(name);
            if (v == null || v.isBlank()) throw new IllegalArgumentException("Missing field: " + name);
            return v;
        }

        String optionalStr(String name) {
            Object v = body.get(name);
            return v == null ? null : String.valueOf(v);
        }

        double num(String name) {
            Object v = body.get(name);
            if (v instanceof Number n) return n.doubleValue();
            if (v instanceof String s && !s.isBlank()) return Double.parseDouble(s);
            throw new IllegalArgumentException("Missing or invalid number: " + name);
        }

        LocalDate date(String name) {
            return LocalDate.parse(str(name));
        }

        LocalDateTime optionalDateTime(String name) {
            String v = optionalStr(name);
            return (v == null || v.isBlank()) ? null : LocalDateTime.parse(v);
        }
    }

    private final ChildManagementMain app = new ChildManagementMain();
    private final Map<String, Route> routes = new HashMap<>();

    public ApiServer() {
        registerRoutes();
    }

    private void get(String path, Route r) { routes.put("GET " + path, r); }
    private void post(String path, Route r) { routes.put("POST " + path, r); }
    private void put(String path, Route r) { routes.put("PUT " + path, r); }

    private void registerRoutes() {
        // ---------------- login ----------------
        post("/api/login", req -> {
            String username = req.str("username");
            String password = req.str("password");
            LoginCredentials account = app.retrieveUserAccount(username);
            // The login form doesn't ask for a role, so use the role stored on the account.
            if (account == null || !app.login(username, password, account.getRole())) {
                throw new UnauthorizedException("Incorrect username or password.");
            }
            return userInfo(app.getCurrentUser());
        });
        post("/api/logout", req -> { app.logout(); return ok(); });
        get("/api/me", req -> app.getCurrentUser() == null ? null : userInfo(app.getCurrentUser()));

        // ---------------- accounts ----------------
        // Creates login credentials with a generated username and password. The plain password is
        // returned once so the administrator can give it to the user; only its hash is stored.
        post("/api/accounts", req -> {
            String username = app.GenerateUsername(req.str("firstName"), req.str("lastName"));
            String password = ChildManagementMain.GeneratePassword();
            app.createUserAccount(new LoginCredentials(username, req.str("email"),
                    PasswordHasher.hash(password), req.str("role")));
            Map<String, Object> result = new LinkedHashMap<>();
            result.put("username", username);
            result.put("password", password);
            return result;
        });
        post("/api/accounts/remove", req -> { app.removeUserAccount(req.str("username")); return ok(); });

        // ---------------- children ----------------
        get("/api/children", req -> {
            String first = req.optionalQuery("caretakerFirstName");
            String last = req.optionalQuery("caretakerLastName");
            return (first != null && last != null)
                    ? app.retrieveChildrenByPrimaryCaretaker(first, last)
                    : app.retrieveAllChildren();
        });
        get("/api/children/one", req -> {
            Child child = app.retrieveChild(req.query("firstName"), req.query("lastName"));
            if (child == null) throw new IllegalArgumentException("Child not found");
            return child;
        });

        // ---------------- people ----------------
        get("/api/staff", req -> app.retrieveAllStaff());
        post("/api/staff/archive", req -> { app.archiveStaff(req.str("username")); return ok(); });
        get("/api/primary-caretakers", req -> app.retrieveAllPrimaryCaretakers());
        post("/api/primary-caretakers/archive", req -> {
            app.archivePrimaryCaretaker(req.str("firstName"), req.str("lastName"));
            return ok();
        });
        get("/api/secondary-caretakers", req -> app.retrieveAllSecondaryCaretakers());
        post("/api/secondary-caretakers/archive", req -> {
            app.archiveSecondaryCaretaker(req.str("firstName"), req.str("lastName"));
            return ok();
        });

        // ---------------- secondary caretaker assignments ----------------
        get("/api/assignments", req ->
                app.retrieveCaretakersByChild(req.query("childFirstName"), req.query("childLastName")));
        post("/api/assignments", req -> {
            app.assignSecondaryCaretaker(req.str("childFirstName"), req.str("childLastName"),
                    req.str("caretakerFirstName"), req.str("caretakerLastName"));
            return ok();
        });
        post("/api/assignments/remove", req -> {
            app.removeSecondaryCaretaker(req.str("childFirstName"), req.str("childLastName"),
                    req.str("caretakerFirstName"), req.str("caretakerLastName"));
            return ok();
        });

        // ---------------- child requests ----------------
        get("/api/child-requests", req -> req.optionalQuery("type") != null
                && ChildRequest.REMOVE.equals(ChildRequest.normalizeRequestType(req.optionalQuery("type")))
                ? app.retrieveRemoveChildQueue()
                : app.retrieveAddChildQueue());
        // For removal requests only firstName, lastName, requestType and removalReason are needed;
        // the rest is copied from the child's record.
        post("/api/child-requests", req -> {
            app.submitChildRequest(new ChildRequest(req.str("firstName"), req.str("lastName"),
                    req.optionalStr("primaryCaretakerFirstName"), req.optionalStr("primaryCaretakerLastName"),
                    req.optionalStr("dateOfBirth") == null ? null : req.date("dateOfBirth"),
                    req.optionalStr("medicationInfo"), req.optionalStr("group"),
                    req.str("requestType"), req.optionalStr("removalReason")));
            return ok();
        });
        post("/api/child-requests/next", req -> app.retrieveNextChildRequest(req.str("type")));
        post("/api/child-requests/approve", req -> {
            app.approveChildRequest(req.str("firstName"), req.str("lastName"));
            return ok();
        });
        post("/api/child-requests/reject", req -> {
            app.rejectChildRequest(req.str("firstName"), req.str("lastName"));
            return ok();
        });

        // ---------------- medications ----------------
        get("/api/medications", req ->
                app.retrieveMedications(req.query("childFirstName"), req.query("childLastName")));
        post("/api/medications", req -> { app.addMedication(medication(req)); return ok(); });
        put("/api/medications", req -> { app.updateMedication(medication(req)); return ok(); });
        post("/api/medications/remove", req -> {
            app.removeMedication(req.str("childFirstName"), req.str("childLastName"), req.str("name"));
            return ok();
        });

        // ---------------- user requests ----------------
        get("/api/user-requests", req -> app.retrieveUserRequestQueue(
                req.optionalQuery("type") == null ? UserRequest.ADD : req.optionalQuery("type")));
        post("/api/user-requests", req -> {
            app.submitUserRequest(new UserRequest(req.str("firstName"), req.str("lastName"),
                    req.optionalStr("email"), req.optionalStr("phone"),
                    req.optionalStr("addressLine1"), req.optionalStr("addressLine2"), req.optionalStr("city"),
                    req.optionalStr("state"), req.optionalStr("zipCode"), req.str("accountType"),
                    req.str("requestType"), req.optionalStr("removalReason")));
            return ok();
        });
        post("/api/user-requests/next", req -> app.retrieveNextUserRequest(req.str("type")));
        post("/api/user-requests/approve", req -> {
            app.approveUserRequest(req.str("firstName"), req.str("lastName"));
            return ok();
        });
        post("/api/user-requests/reject", req -> {
            app.rejectUserRequest(req.str("firstName"), req.str("lastName"));
            return ok();
        });

        // ---------------- attendance ----------------
        get("/api/attendance", req -> {
            String date = req.optionalQuery("date");
            String first = req.optionalQuery("childFirstName");
            String last = req.optionalQuery("childLastName");
            if (date != null) return app.retrieveAttendanceByDate(LocalDate.parse(date));
            if (first != null && last != null) return app.retrieveAttendanceByChild(first, last);
            return app.retrieveAllAttendance();
        });
        post("/api/attendance/drop-off", req -> {
            LocalDateTime time = req.optionalDateTime("dropOffTime");
            // StaffUsername is required by the table; default to the logged-in staff member.
            String staff = req.optionalStr("staffUsername");
            if (staff == null && app.getCurrentUser() != null) staff = app.getCurrentUser().getUsername();
            if (staff == null) throw new IllegalArgumentException("Missing field: staffUsername");
            Attendance a = new Attendance(req.str("childFirstName"), req.str("childLastName"),
                    time != null ? time : LocalDateTime.now(),
                    req.str("dropOffFirstName"), req.str("dropOffLastName"), staff);
            app.recordDropOff(a);
            return a; // includes the new attendanceID
        });
        post("/api/attendance/pick-up", req -> {
            Attendance pickUp = new Attendance(0, null, null, null, req.optionalDateTime("pickUpTime"), null,
                    null, null, req.str("pickUpFirstName"), req.str("pickUpLastName"), null);
            app.recordPickUp((int) req.num("attendanceID"), pickUp);
            return ok();
        });

        // ---------------- payments ----------------
        get("/api/payments", req -> {
            String first = req.optionalQuery("childFirstName");
            String last = req.optionalQuery("childLastName");
            return (first != null && last != null)
                    ? app.retrievePaymentsByChild(first, last)
                    : app.retrieveAllPayments();
        });
        get("/api/payments/outstanding", req -> app.retrieveOutstandingPayments());
        post("/api/payments", req -> {
            Payment p = new Payment(req.str("childFirstName"), req.str("childLastName"), req.num("amountDue"));
            app.createPayment(p);
            return p; // includes the new paymentID
        });
        put("/api/payments", req -> {
            app.updatePayment(new Payment((int) req.num("paymentID"), req.str("childFirstName"),
                    req.str("childLastName"), req.num("amountDue"), req.num("amountPaid"), req.str("status"),
                    req.optionalDateTime("recordedAt"), req.optionalDateTime("paidAt")));
            return ok();
        });
    }

    // ------------------------------------------------------------------ plumbing

    private static Map<String, Object> ok() {
        return Map.of("ok", true);
    }

    private static Medication medication(Request req) {
        return new Medication(req.str("childFirstName"), req.str("childLastName"), req.str("name"),
                req.optionalStr("directions"), req.optionalStr("dosage"), req.optionalStr("notes"));
    }

    private static Map<String, Object> userInfo(LoginCredentials c) {
        Map<String, Object> info = new LinkedHashMap<>();
        info.put("username", c.getUsername());
        info.put("email", c.getEmail());
        info.put("role", c.getRole());
        info.put("displayName", displayName(c));
        return info;
    }

    /** "First Last" from the staff or caretaker record, falling back to the username. */
    private static String displayName(LoginCredentials c) {
        try {
            String role = c.getRole() == null ? "" : c.getRole().toLowerCase();
            if (role.contains("staff")) {
                Staff s = c.retrieveStaffAccount(c.getUsername());
                if (s != null) return s.getFirstName() + " " + s.getLastName();
            } else if (role.contains("caretaker")) {
                PrimaryCaretaker p = c.retrievePrimaryCaretakerAccount(c.getUsername());
                if (p != null) return p.getFirstName() + " " + p.getLastName();
            }
        } catch (DatabaseException ignored) {
            // no matching record; use the username
        }
        return c.getUsername();
    }

    private static final class UnauthorizedException extends RuntimeException {
        UnauthorizedException(String message) { super(message); }
    }

    private void handle(HttpExchange ex) throws IOException {
        int status = 200;
        Object result;
        try {
            String path = ex.getRequestURI().getPath().replaceAll("/+$", "");
            Route route = routes.get(ex.getRequestMethod() + " " + path);
            if (route == null) {
                status = 404;
                result = error("No API route for " + ex.getRequestMethod() + " " + path);
            } else {
                String body = new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
                result = route.handle(new Request(parseQuery(ex.getRequestURI().getRawQuery()),
                        Json.parseObject(body)));
            }
        } catch (UnauthorizedException e) {
            status = 401;
            result = error(e.getMessage());
        } catch (IllegalArgumentException | DateTimeParseException e) {
            // bad input, or the record doesn't exist
            status = e.getMessage() != null && e.getMessage().contains("not found") ? 404 : 400;
            result = error(e.getMessage());
        } catch (IllegalStateException e) {
            status = 409; // e.g. approving a request that wasn't retrieved for review first
            result = error(e.getMessage());
        } catch (Exception e) {
            status = 500;
            e.printStackTrace();
            String cause = e.getCause() != null ? " (" + e.getCause().getMessage() + ")" : "";
            result = error(e.getMessage() + cause);
        }

        byte[] bytes = Json.write(result).getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        ex.sendResponseHeaders(status, bytes.length);
        try (OutputStream out = ex.getResponseBody()) {
            out.write(bytes);
        }
    }

    private static Map<String, Object> error(String message) {
        return Map.of("error", message == null ? "Unknown error" : message);
    }

    private static Map<String, String> parseQuery(String raw) {
        Map<String, String> query = new HashMap<>();
        if (raw == null || raw.isEmpty()) return query;
        for (String pair : raw.split("&")) {
            int eq = pair.indexOf('=');
            String key = URLDecoder.decode(eq < 0 ? pair : pair.substring(0, eq), StandardCharsets.UTF_8);
            String value = eq < 0 ? "" : URLDecoder.decode(pair.substring(eq + 1), StandardCharsets.UTF_8);
            query.put(key, value);
        }
        return query;
    }

    public void start(int port) throws IOException {
        HttpServer server = HttpServer.create(new InetSocketAddress(port), 0);
        server.createContext("/api", this::handle);
        // Default executor = one thread, so requests are handled one at a time. That keeps the
        // shared ChildManagementMain (logged-in user, requests under review) consistent.
        server.start();
        System.out.println("API server running on http://localhost:" + port + "/api");
    }

    public static void main(String[] args) throws IOException {
        int port = Integer.parseInt(System.getProperty("api.port", "8080"));
        new ApiServer().start(port);
    }
}
