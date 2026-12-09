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
import java.util.Set;
import java.util.concurrent.Executors;

/**
 * HTTP + JSON layer between the React front end and ChildManagementMain.
 *
 * Every route lives under /api. The front end calls these through src/api/ (fetch), and
 * Vite's dev server forwards /api/* to this server (see vite.config.js).
 *
 * Logins and permissions (explained in detail in docs/SESSIONS.md):
 *  - POST /api/login checks the password and emails a verification code (TwoFactorManager,
 *    EmailSender). POST /api/login/verify checks that code, starts a session (SessionManager) and
 *    sends the session ID back in a cookie. The browser then sends that cookie with every request.
 *  - Every route is registered with the roles allowed to call it (see the Access constants).
 *    Before a route runs, handle() looks up the caller's session from the cookie and refuses the
 *    request with 401 (not logged in) or 403 (logged in, but not allowed).
 *  - Caretakers may only see and change records for children they are the primary caretaker of
 *    (requireChildAccess).
 *  - An account with a temporary (system-generated) password must change it first: until then
 *    every route except those in PASSWORD_CHANGE_ALLOWED is refused with 403.
 *
 * Run:  java -cp "out;lib/*" childmanagement.ApiServer
 * Port: -Dapi.port=8080 (default 8080). Database settings: see Database.java.
 */
public class ApiServer {

    // ------------------------------------------------------------------ who may call a route

    /** No login needed (logging in, requesting an account). */
    private static final Set<String> PUBLIC = Set.of();
    /** Anyone who is logged in, whatever their role. */
    private static final Set<String> LOGGED_IN = Set.of("*");
    private static final Set<String> ADMIN = Set.of(ChildManagementMain.ROLE_ADMIN);
    private static final Set<String> STAFF = Set.of(ChildManagementMain.ROLE_STAFF);
    /** Staff, or a caretaker for their own children (checked again inside the route). */
    private static final Set<String> STAFF_OR_CARETAKER =
            Set.of(ChildManagementMain.ROLE_STAFF, ChildManagementMain.ROLE_PRIMARY_CARETAKER);
    private static final Set<String> CARETAKER = Set.of(ChildManagementMain.ROLE_PRIMARY_CARETAKER);

    /** The only logged-in routes a user on a temporary password may call. */
    private static final Set<String> PASSWORD_CHANGE_ALLOWED =
            Set.of("POST /api/accounts/change-password", "POST /api/logout", "GET /api/me");

    /** Name of the cookie that holds the session ID. */
    static final String SESSION_COOKIE = "SESSION";

    @FunctionalInterface
    private interface Route {
        Object handle(Request req) throws Exception;
    }

    /** A route plus the roles allowed to call it. */
    private record Endpoint(Set<String> allowedRoles, Route route) { }

    /**
     * Parsed request: query-string values, JSON body values, and the caller's session
     * (null for a public route when nobody is logged in).
     */
    private record Request(Map<String, String> query, Map<String, Object> body,
                           SessionManager.Session session, HttpExchange exchange) {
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

        boolean isCaretaker() {
            return session != null && session.hasRole(ChildManagementMain.ROLE_PRIMARY_CARETAKER);
        }
    }

    private final ChildManagementMain app = new ChildManagementMain();
    private final SessionManager sessions = new SessionManager();
    private final TwoFactorManager twoFactor = new TwoFactorManager();
    private final Map<String, Endpoint> routes = new HashMap<>();

    public ApiServer() {
        registerRoutes();
    }

    private void get(String path, Set<String> roles, Route r) { routes.put("GET " + path, new Endpoint(roles, r)); }
    private void post(String path, Set<String> roles, Route r) { routes.put("POST " + path, new Endpoint(roles, r)); }
    private void put(String path, Set<String> roles, Route r) { routes.put("PUT " + path, new Endpoint(roles, r)); }

    private void registerRoutes() {
        // ---------------- login / logout ----------------
        // Step 1 of 2: check the password and email a verification code. No session is started
        // yet, so the password alone doesn't log anyone in. Returns {challengeId, maskedEmail}.
        post("/api/login", PUBLIC, req -> {
            LoginCredentials account = app.authenticate(req.str("username"), req.str("password"));
            if (account == null) throw new UnauthorizedException("Incorrect username or password.");
            if (account.getEmail() == null || account.getEmail().isBlank()) {
                throw new IllegalStateException("This account has no email address, so a verification code can't be "
                        + "sent. Ask an administrator to add one.");
            }

            // If this browser was already logged in (maybe as someone else), end that session first.
            sessions.remove(sessionIdFrom(req.exchange()));
            clearSessionCookie(req.exchange());
            TwoFactorManager.Challenge challenge = twoFactor.start(account);
            sendVerificationEmail(challenge);
            Map<String, Object> result = new LinkedHashMap<>();
            result.put("challengeId", challenge.id);
            result.put("maskedEmail", TwoFactorManager.maskEmail(account.getEmail()));
            return result;
        });
        // Step 2 of 2: the emailed code. Only now is the session started and the cookie set.
        post("/api/login/verify", PUBLIC, req -> {
            LoginCredentials account = twoFactor.verify(req.str("challengeId"), req.str("code"));
            String[] name = personName(account);
            SessionManager.Session session = sessions.create(account, name[0], name[1]);
            setSessionCookie(req.exchange(), session.id);
            return userInfo(session);
        });
        post("/api/login/resend", PUBLIC, req -> {
            sendVerificationEmail(twoFactor.find(req.str("challengeId")));
            return ok();
        });
        post("/api/login/cancel", PUBLIC, req -> {
            twoFactor.cancel(req.optionalStr("challengeId"));
            return ok();
        });
        post("/api/logout", PUBLIC, req -> {
            sessions.remove(sessionIdFrom(req.exchange()));
            clearSessionCookie(req.exchange());
            return ok();
        });
        // Who am I? null if this browser isn't logged in (or the session expired).
        get("/api/me", PUBLIC, req -> req.session() == null ? null : userInfo(req.session()));

        // ---------------- accounts ----------------
        // Creates login credentials with a generated username and password. The plain password is
        // returned once so the administrator can give it to the user; only its hash is stored.
        post("/api/accounts", ADMIN, req -> {
            String username = app.GenerateUsername(req.str("firstName"), req.str("lastName"));
            String password = ChildManagementMain.GeneratePassword();
            // temporary password: the user must replace it the first time they log in
            app.createUserAccount(new LoginCredentials(username, req.str("email"),
                    PasswordHasher.hash(password), req.str("role"), true));
            Map<String, Object> result = new LinkedHashMap<>();
            result.put("username", username);
            result.put("password", password);
            return result;
        });
        post("/api/accounts/remove", ADMIN, req -> {
            app.removeUserAccount(req.str("username"));
            sessions.removeAllFor(req.str("username"));
            return ok();
        });
        // Changes the caller's own password (the username comes from their session, not the request).
        // Also how a user on a temporary password unlocks the rest of the API.
        post("/api/accounts/change-password", LOGGED_IN, req -> {
            app.changePassword(req.session().username, req.str("oldPassword"), req.str("newPassword"));
            sessions.clearMustChangePassword(req.session().username);
            return ok();
        });

        // ---------------- children ----------------
        // Caretakers always get their own children, whatever names they send.
        get("/api/children", STAFF_OR_CARETAKER, req -> {
            if (req.isCaretaker()) {
                return app.retrieveChildrenByPrimaryCaretaker(req.session().firstName, req.session().lastName);
            }
            String first = req.optionalQuery("caretakerFirstName");
            String last = req.optionalQuery("caretakerLastName");
            return (first != null && last != null)
                    ? app.retrieveChildrenByPrimaryCaretaker(first, last)
                    : app.retrieveAllChildren();
        });
        get("/api/children/one", STAFF_OR_CARETAKER, req -> requireChildAccess(req, req.query("firstName"), req.query("lastName")));

        // ---------------- people (administrator) ----------------
        get("/api/staff", ADMIN, req -> app.retrieveAllStaff());
        post("/api/staff/archive", ADMIN, req -> {
            app.archiveStaff(req.str("username"));
            sessions.removeAllFor(req.str("username")); // log them out everywhere
            return ok();
        });
        post("/api/staff/update", ADMIN, req -> {
            app.updateStaffContact(req.str("username"), req.str("email"), req.str("phone"));
            return ok();
        });
        get("/api/primary-caretakers", ADMIN, req -> app.retrieveAllPrimaryCaretakers());
        post("/api/primary-caretakers/update", ADMIN, req -> {
            app.updatePrimaryCaretakerContact(req.str("firstName"), req.str("lastName"), req.str("email"),
                    req.str("phone"), req.str("addressLine1"), req.optionalStr("addressLine2"), req.str("city"),
                    req.str("state"), req.str("zipcode"));
            return ok();
        });
        post("/api/primary-caretakers/archive", ADMIN, req -> {
            app.archivePrimaryCaretaker(req.str("firstName"), req.str("lastName"));
            logOutPerson(req.str("firstName"), req.str("lastName"));
            return ok();
        });
        get("/api/secondary-caretakers", ADMIN, req -> app.retrieveAllSecondaryCaretakers());
        post("/api/secondary-caretakers/archive", ADMIN, req -> {
            app.archiveSecondaryCaretaker(req.str("firstName"), req.str("lastName"));
            return ok();
        });

        // ---------------- secondary caretaker assignments ----------------
        get("/api/assignments", STAFF_OR_CARETAKER, req -> {
            requireChildAccess(req, req.query("childFirstName"), req.query("childLastName"));
            return app.retrieveCaretakersByChild(req.query("childFirstName"), req.query("childLastName"));
        });
        post("/api/assignments", STAFF_OR_CARETAKER, req -> {
            requireChildAccess(req, req.str("childFirstName"), req.str("childLastName"));
            app.assignSecondaryCaretaker(req.str("childFirstName"), req.str("childLastName"),
                    req.str("caretakerFirstName"), req.str("caretakerLastName"));
            return ok();
        });
        // Adds a new (or existing) secondary caretaker and authorizes them for the child.
        post("/api/assignments/add-caretaker", STAFF_OR_CARETAKER, req -> {
            requireChildAccess(req, req.str("childFirstName"), req.str("childLastName"));
            app.addSecondaryCaretakerToChild(req.str("childFirstName"), req.str("childLastName"),
                    new SecondaryCaretaker(req.str("firstName"), req.str("lastName"), req.str("email"),
                            req.str("phone"), req.str("addressLine1"), req.optionalStr("addressLine2"),
                            req.str("city"), req.str("state"), req.str("zipcode")));
            return ok();
        });
        // Primary caretakers with an account that can be picked as a secondary caretaker (names only).
        get("/api/primary-caretakers/linkable", STAFF_OR_CARETAKER, req -> req.isCaretaker()
                ? app.retrieveLinkablePrimaryCaretakers(req.session().firstName, req.session().lastName)
                : app.retrieveLinkablePrimaryCaretakers(null, null));
        // Authorizes an existing primary caretaker for the child, using the details on their account.
        post("/api/assignments/add-primary-caretaker", STAFF_OR_CARETAKER, req -> {
            requireChildAccess(req, req.str("childFirstName"), req.str("childLastName"));
            app.addPrimaryCaretakerToChild(req.str("childFirstName"), req.str("childLastName"),
                    req.str("caretakerFirstName"), req.str("caretakerLastName"));
            return ok();
        });
        post("/api/assignments/remove", STAFF_OR_CARETAKER, req -> {
            requireChildAccess(req, req.str("childFirstName"), req.str("childLastName"));
            app.removeSecondaryCaretaker(req.str("childFirstName"), req.str("childLastName"),
                    req.str("caretakerFirstName"), req.str("caretakerLastName"));
            return ok();
        });

        // ---------------- child requests ----------------
        get("/api/child-requests", STAFF, req -> req.optionalQuery("type") != null
                && ChildRequest.REMOVE.equals(ChildRequest.normalizeRequestType(req.optionalQuery("type")))
                ? app.retrieveRemoveChildQueue()
                : app.retrieveAddChildQueue());
        // Caretakers submit requests. For "Add" the caretaker is always recorded as the primary
        // caretaker; for "Removal" the child must be theirs. For removal requests only firstName,
        // lastName, requestType and removalReason are needed (the rest is copied from the record).
        post("/api/child-requests", CARETAKER, req -> {
            String type = ChildRequest.normalizeRequestType(req.str("requestType"));
            if (ChildRequest.REMOVE.equals(type)) requireChildAccess(req, req.str("firstName"), req.str("lastName"));
            app.submitChildRequest(new ChildRequest(req.str("firstName"), req.str("lastName"),
                    req.session().firstName, req.session().lastName,
                    req.optionalStr("dateOfBirth") == null ? null : req.date("dateOfBirth"),
                    req.optionalStr("medicationInfo"), req.optionalStr("group"),
                    type, req.optionalStr("removalReason")));
            return ok();
        });
        post("/api/child-requests/next", STAFF, req -> app.retrieveNextChildRequest(req.str("type")));
        post("/api/child-requests/approve", STAFF, req -> {
            app.approveChildRequest(req.str("firstName"), req.str("lastName"));
            return ok();
        });
        post("/api/child-requests/reject", STAFF, req -> {
            app.rejectChildRequest(req.str("firstName"), req.str("lastName"));
            return ok();
        });

        // ---------------- medications ----------------
        get("/api/medications", STAFF_OR_CARETAKER, req -> {
            requireChildAccess(req, req.query("childFirstName"), req.query("childLastName"));
            return app.retrieveMedications(req.query("childFirstName"), req.query("childLastName"));
        });
        post("/api/medications", STAFF, req -> { app.addMedication(medication(req)); return ok(); });
        put("/api/medications", STAFF, req -> { app.updateMedication(medication(req)); return ok(); });
        post("/api/medications/remove", STAFF, req -> {
            app.removeMedication(req.str("childFirstName"), req.str("childLastName"), req.str("name"));
            return ok();
        });

        // ---------------- user requests ----------------
        get("/api/user-requests", ADMIN, req -> app.retrieveUserRequestQueue(
                req.optionalQuery("type") == null ? UserRequest.ADD : req.optionalQuery("type")));
        // Public: people request an account from the login page, before they have one.
        post("/api/user-requests", PUBLIC, req -> {
            app.submitUserRequest(new UserRequest(req.str("firstName"), req.str("lastName"),
                    req.optionalStr("email"), req.optionalStr("phone"),
                    req.optionalStr("addressLine1"), req.optionalStr("addressLine2"), req.optionalStr("city"),
                    req.optionalStr("state"), req.optionalStr("zipCode"), req.str("accountType"),
                    req.str("requestType"), req.optionalStr("removalReason")));
            return ok();
        });
        post("/api/user-requests/next", ADMIN, req -> app.retrieveNextUserRequest(req.str("type")));
        // Add-account decisions also email the requestor; the response reports delivery status.
        post("/api/user-requests/approve", ADMIN, req -> {
            String firstName = req.str("firstName");
            String lastName = req.str("lastName");
            UserRequest userRequest = app.retrieveUserRequestForDecision(firstName, lastName);
            Map<String, String> newLogin = app.approveUserRequest(firstName, lastName);
            if (userRequest != null && UserRequest.REMOVE.equals(userRequest.getRequestType())) {
                logOutPerson(firstName, lastName);
            }
            if (userRequest == null || !UserRequest.ADD.equals(userRequest.getRequestType())) {
                return newLogin != null ? newLogin : ok();
            }
            Map<String, Object> result = new LinkedHashMap<>();
            if (newLogin != null) result.putAll(newLogin);
            result.putAll(sendAccountDecisionEmail(userRequest, true, newLogin));
            return result;
        });
        post("/api/user-requests/reject", ADMIN, req -> {
            String firstName = req.str("firstName");
            String lastName = req.str("lastName");
            UserRequest userRequest = app.retrieveUserRequestForDecision(firstName, lastName);
            app.rejectUserRequest(firstName, lastName);
            if (userRequest == null || !UserRequest.ADD.equals(userRequest.getRequestType())) return ok();
            return sendAccountDecisionEmail(userRequest, false, null);
        });

        // ---------------- attendance ----------------
        get("/api/attendance", STAFF_OR_CARETAKER, req -> {
            String date = req.optionalQuery("date");
            String first = req.optionalQuery("childFirstName");
            String last = req.optionalQuery("childLastName");
            if (req.isCaretaker() || (first != null && last != null)) {
                // caretakers may only ask about one of their own children
                requireChildAccess(req, req.query("childFirstName"), req.query("childLastName"));
                return app.retrieveAttendanceByChild(first, last);
            }
            if (date != null) return app.retrieveAttendanceByDate(LocalDate.parse(date));
            return app.retrieveAllAttendance();
        });
        // The staff member recorded on the attendance row is whoever is logged in.
        post("/api/attendance/drop-off", STAFF, req -> {
            LocalDateTime time = req.optionalDateTime("dropOffTime");
            Attendance a = new Attendance(req.str("childFirstName"), req.str("childLastName"),
                    time != null ? time : LocalDateTime.now(),
                    req.str("dropOffFirstName"), req.str("dropOffLastName"), req.session().username);
            app.recordDropOff(a);
            return a; // includes the new attendanceID
        });
        post("/api/attendance/pick-up", STAFF, req -> {
            Attendance pickUp = new Attendance(0, null, null, null, req.optionalDateTime("pickUpTime"), null,
                    null, null, req.str("pickUpFirstName"), req.str("pickUpLastName"), null);
            app.recordPickUp((int) req.num("attendanceID"), pickUp);
            return ok();
        });

        // ---------------- payments ----------------
        get("/api/payments", STAFF_OR_CARETAKER, req -> {
            String first = req.optionalQuery("childFirstName");
            String last = req.optionalQuery("childLastName");
            if (req.isCaretaker() || (first != null && last != null)) {
                requireChildAccess(req, req.query("childFirstName"), req.query("childLastName"));
                return app.retrievePaymentsByChild(first, last);
            }
            return app.retrieveAllPayments();
        });
        get("/api/payments/outstanding", STAFF, req -> app.retrieveOutstandingPayments());
        // amountPaid, status, recordedAt and dueDate are optional (default 0, "Pending", now, none).
        post("/api/payments", STAFF, req -> {
            double amountPaid = req.optionalStr("amountPaid") == null ? 0 : req.num("amountPaid");
            LocalDateTime recordedAt = req.optionalDateTime("recordedAt");
            Payment p = new Payment(0, req.str("childFirstName"), req.str("childLastName"), req.num("amountDue"),
                    amountPaid, req.optionalStr("status") == null ? "Pending" : req.str("status"),
                    recordedAt != null ? recordedAt : LocalDateTime.now(),
                    amountPaid > 0 ? LocalDateTime.now() : null, req.optionalDateTime("dueDate"));
            app.createPayment(p);
            return p; // includes the new paymentID
        });
        // A payment toward one bill. A caretaker may only pay bills for their own children.
        post("/api/payments/pay", STAFF_OR_CARETAKER, req -> {
            int paymentID = (int) req.num("paymentID");
            if (req.isCaretaker()) {
                Payment bill = app.retrievePayment(paymentID);
                if (bill == null) throw new IllegalArgumentException("Payment record not found: " + paymentID);
                requireChildAccess(req, bill.getChildFirstName(), bill.getChildLastName());
            }
            return app.makePayment(paymentID, req.num("amount"));
        });
        put("/api/payments", STAFF, req -> {
            app.updatePayment(new Payment((int) req.num("paymentID"), req.str("childFirstName"),
                    req.str("childLastName"), req.num("amountDue"), req.num("amountPaid"), req.str("status"),
                    req.optionalDateTime("recordedAt"), req.optionalDateTime("paidAt"),
                    req.optionalDateTime("dueDate")));
            return ok();
        });
        post("/api/payments/remove", STAFF, req -> {
            app.deletePayment((int) req.num("paymentID"));
            return ok();
        });
    }

    // ------------------------------------------------------------------ permission helpers

    /**
     * Staff may see any child. A caretaker may only see children whose primary caretaker they are;
     * for anyone else this throws ForbiddenException (403). Returns the child.
     */
    private Child requireChildAccess(Request req, String childFirstName, String childLastName) {
        Child child = app.retrieveChild(childFirstName, childLastName);
        if (child == null) throw new IllegalArgumentException("Child not found: " + childFirstName + " " + childLastName);
        if (req.isCaretaker()) {
            SessionManager.Session s = req.session();
            boolean isTheirs = child.getPrimaryCaretakerFirstName().equalsIgnoreCase(s.firstName)
                    && child.getPrimaryCaretakerLastName().equalsIgnoreCase(s.lastName);
            if (!isTheirs) throw new ForbiddenException("You can only access your own children's records.");
        }
        return child;
    }

    /** Ends the sessions of a staff member or primary caretaker found by name (after archiving them). */
    private void logOutPerson(String firstName, String lastName) {
        Staff staff = app.findStaffByName(firstName, lastName);
        if (staff != null) sessions.removeAllFor(staff.getUsername());
        for (PrimaryCaretaker caretaker : app.retrieveAllPrimaryCaretakers()) {
            if (caretaker.getFirstName().equalsIgnoreCase(firstName) && caretaker.getLastName().equalsIgnoreCase(lastName)) {
                sessions.removeAllFor(caretaker.getUsername());
            }
        }
    }

    // ------------------------------------------------------------------ session cookies

    /**
     * Sends the session ID to the browser. The browser stores it and sends it back with every
     * request to this site. What each attribute means:
     *   HttpOnly     - JavaScript on the page can't read the cookie, so a malicious script
     *                  can't steal the session ID. Only the browser itself sends it.
     *   SameSite=Lax - the browser won't send the cookie on requests that other websites trigger
     *                  in the background (protects against "cross-site request forgery").
     *   Path=/       - send it for every page/URL on this site.
     *   (no Max-Age) - a "session cookie": the browser forgets it when it is closed. The server
     *                  also ends the session after SessionManager.IDLE_TIMEOUT of inactivity.
     *   Secure       - not set, because the dev server uses http://. Add it when the site uses
     *                  https://, so the cookie is never sent unencrypted.
     */
    private static void setSessionCookie(HttpExchange ex, String sessionId) {
        ex.getResponseHeaders().add("Set-Cookie", SESSION_COOKIE + "=" + sessionId + "; HttpOnly; SameSite=Lax; Path=/");
    }

    /** Tells the browser to delete the cookie (Max-Age=0 means "expires now"). */
    private static void clearSessionCookie(HttpExchange ex) {
        ex.getResponseHeaders().add("Set-Cookie", SESSION_COOKIE + "=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0");
    }

    /** Reads the session ID from the request's Cookie header ("SESSION=abc; other=xyz"), or null. */
    private static String sessionIdFrom(HttpExchange ex) {
        for (String header : ex.getRequestHeaders().getOrDefault("Cookie", java.util.List.of())) {
            for (String cookie : header.split(";")) {
                String[] parts = cookie.trim().split("=", 2);
                if (parts.length == 2 && parts[0].equals(SESSION_COOKIE) && !parts[1].isEmpty()) return parts[1];
            }
        }
        return null;
    }

    // ------------------------------------------------------------------ plumbing

    private static Map<String, Object> ok() {
        return Map.of("ok", true);
    }

    private static Medication medication(Request req) {
        return new Medication(req.str("childFirstName"), req.str("childLastName"), req.str("name"),
                req.optionalStr("directions"), req.optionalStr("dosage"), req.optionalStr("notes"));
    }

    /** What the front end gets back about the logged-in user (never the password hash or session ID). */
    private static Map<String, Object> userInfo(SessionManager.Session s) {
        Map<String, Object> info = new LinkedHashMap<>();
        info.put("username", s.username);
        info.put("email", s.email);
        info.put("role", s.role);
        info.put("firstName", s.firstName);
        info.put("lastName", s.lastName);
        info.put("displayName", s.firstName != null ? s.firstName + " " + s.lastName : s.username);
        info.put("mustChangePassword", s.mustChangePassword);
        return info;
    }

    /**
     * Makes a new code for the pending login and emails it to the account's address. The code is
     * only ever in the email: it isn't returned to the browser or printed in the server log.
     * If the email can't be sent, the pending login is thrown away so the user starts again.
     */
    private void sendVerificationEmail(TwoFactorManager.Challenge challenge) {
        String code = twoFactor.newCode(challenge);
        String minutes = String.valueOf(TwoFactorManager.CODE_LIFETIME.toMinutes());
        try {
            EmailSender.send(challenge.login.getEmail(), "Your Smart Children verification code",
                    "Hello,\n\n"
                    + "Your Smart Children verification code is: " + code + "\n\n"
                    + "Enter it on the login page to finish logging in. It expires in " + minutes + " minutes.\n\n"
                    + "If you didn't try to log in, someone may know your password. Please change it.\n");
        } catch (IllegalStateException e) {
            twoFactor.cancel(challenge.id);
            throw e; // mail.properties isn't set up; the message says what to do
        } catch (Exception e) {
            twoFactor.cancel(challenge.id);
            System.err.println("Could not send verification email: " + e.getMessage());
            throw new IllegalStateException("The verification email couldn't be sent. Please try again later.");
        }
    }

    /** Sends an account-application decision email and reports failures without hiding the decision. */
    private static Map<String, Object> sendAccountDecisionEmail(
            UserRequest request, boolean approved, Map<String, String> newLogin) {
        Map<String, Object> result = new LinkedHashMap<>();
        String decision = approved ? "approved" : "denied";
        String subject = "Your Smart Children account request was " + decision;
        String body = "Hello " + request.getFirstName() + ",\n\n"
                + "Your request for a Smart Children account was " + decision + ".\n";
        if (approved && newLogin != null) {
            body += "\nYour login details are:\n"
                    + "Username: " + newLogin.get("username") + "\n"
                    + "Temporary password: " + newLogin.get("password") + "\n\n"
                    + "Please sign in and change your temporary password.\n";
        } else if (!approved) {
            body += "\nIf you have questions, please contact the Smart Children administrator.\n";
        }
        body += "\nSmart Children\n";

        try {
            EmailSender.send(request.getEmail(), subject, body);
            result.put("emailSent", true);
        } catch (IllegalStateException | IllegalArgumentException e) {
            System.err.println("Could not send account decision email: " + e.getMessage());
            result.put("emailSent", false);
            result.put("emailError", e.getMessage());
        } catch (IOException e) {
            System.err.println("Could not send account decision email: " + e.getMessage());
            result.put("emailSent", false);
            result.put("emailError", "The notification email couldn't be sent. Check the server's SMTP settings.");
        }
        return result;
    }

    /** {first, last} from the staff or caretaker record, or {null, null} (e.g. for the administrator). */
    private static String[] personName(LoginCredentials c) {
        try {
            String role = c.getRole() == null ? "" : c.getRole().toLowerCase();
            if (role.contains("staff")) {
                Staff s = c.retrieveStaffAccount(c.getUsername());
                if (s != null) return new String[] { s.getFirstName(), s.getLastName() };
            } else if (role.contains("caretaker")) {
                PrimaryCaretaker p = c.retrievePrimaryCaretakerAccount(c.getUsername());
                if (p != null) return new String[] { p.getFirstName(), p.getLastName() };
            }
        } catch (DatabaseException ignored) {
            // no matching record
        }
        return new String[] { null, null };
    }

    /** 401: not logged in (or wrong password). */
    private static final class UnauthorizedException extends RuntimeException {
        UnauthorizedException(String message) { super(message); }
    }

    /** 403: logged in, but this user isn't allowed to do this. */
    private static class ForbiddenException extends RuntimeException {
        ForbiddenException(String message) { super(message); }
    }

    /** 403 with passwordChangeRequired: true, so the front end can send the user to change it. */
    private static final class PasswordChangeRequiredException extends ForbiddenException {
        PasswordChangeRequiredException() {
            super("You must change your temporary password before continuing.");
        }
    }

    /**
     * Runs for every request: finds the route, checks the caller's session against the roles the
     * route allows, runs it, and sends the result back as JSON.
     */
    private void handle(HttpExchange ex) throws IOException {
        int status = 200;
        Object result;
        try {
            String path = ex.getRequestURI().getPath().replaceAll("/+$", "");
            String routeKey = ex.getRequestMethod() + " " + path;
            Endpoint endpoint = routes.get(routeKey);
            if (endpoint == null) {
                status = 404;
                result = error("No API route for " + ex.getRequestMethod() + " " + path);
            } else {
                // 1. Who is asking? (null if there's no valid session cookie)
                SessionManager.Session session = sessions.find(sessionIdFrom(ex));
                // 2. Are they allowed to call this route?
                checkAccess(endpoint.allowedRoles(), session);
                // 2b. Still on a temporary password? Only allow changing it (or logging out).
                if (session != null && session.mustChangePassword && !endpoint.allowedRoles().isEmpty()
                        && !PASSWORD_CHANGE_ALLOWED.contains(routeKey)) {
                    throw new PasswordChangeRequiredException();
                }
                // 3. Run it.
                String body = new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
                result = endpoint.route().handle(new Request(parseQuery(ex.getRequestURI().getRawQuery()),
                        Json.parseObject(body), session, ex));
            }
        } catch (UnauthorizedException e) {
            status = 401;
            result = error(e.getMessage());
        } catch (PasswordChangeRequiredException e) {
            status = 403;
            result = Map.of("error", e.getMessage(), "passwordChangeRequired", true);
        } catch (ForbiddenException e) {
            status = 403;
            result = error(e.getMessage());
        } catch (IllegalArgumentException | DateTimeParseException e) {
            // bad input, or the record doesn't exist
            status = e.getMessage() != null && e.getMessage().contains("not found") ? 404 : 400;
            result = error(e.getMessage());
        } catch (IllegalStateException e) {
            status = 409;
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

    /** Throws 401 if the route needs a login and there's no session, 403 if the role isn't allowed. */
    private static void checkAccess(Set<String> allowedRoles, SessionManager.Session session) {
        if (allowedRoles.isEmpty()) return; // PUBLIC
        if (session == null) throw new UnauthorizedException("Please log in (your session may have expired).");
        if (allowedRoles.contains("*")) return; // LOGGED_IN
        for (String role : allowedRoles) {
            if (session.hasRole(role)) return;
        }
        throw new ForbiddenException("Your account (" + session.role + ") isn't allowed to do this.");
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
        // A pool of threads, so several people's requests are handled at the same time instead of
        // waiting in line. Everything shared between requests (sessions, the request maps in
        // ChildManagementMain) uses thread-safe collections; each database call opens its own connection.
        server.setExecutor(Executors.newFixedThreadPool(16));
        server.start();
        System.out.println("API server running on http://localhost:" + port + "/api");
    }

    public static void main(String[] args) throws IOException {
        int port = Integer.parseInt(System.getProperty("api.port", "8080"));
        // Logging in emails a verification code, so say right away if email isn't set up.
        if (!EmailSender.isConfigured()) {
            System.err.println("Warning: email is not set up (see mail.properties.example). Nobody can log in "
                    + "until it is, because the verification code can't be sent.");
        }
        // Children move up an age band as they get older: place them in a color group of their
        // new band now, and again every night just after midnight.
        // Databases created before temporary passwords were tracked get the new column added.
        try {
            new DBInterfaceLoginCredentials().ensureMustChangePasswordColumn();
        } catch (DatabaseException e) {
            System.err.println("Warning: " + e.getMessage() + (e.getCause() != null ? " (" + e.getCause().getMessage() + ")" : ""));
        }
        refreshChildGroups();
        java.util.concurrent.ScheduledExecutorService nightly =
                java.util.concurrent.Executors.newSingleThreadScheduledExecutor(r -> {
                    Thread t = new Thread(r, "child-group-refresh");
                    t.setDaemon(true);
                    return t;
                });
        java.time.LocalDateTime now = java.time.LocalDateTime.now();
        java.time.LocalDateTime next = now.toLocalDate().plusDays(1).atTime(0, 5);
        nightly.scheduleAtFixedRate(ApiServer::refreshChildGroups,
                java.time.Duration.between(now, next).toSeconds(), java.util.concurrent.TimeUnit.DAYS.toSeconds(1),
                java.util.concurrent.TimeUnit.SECONDS);
        new ApiServer().start(port);
    }

    private static void refreshChildGroups() {
        try {
            DBInterfaceChildren.GroupRefresh result;
            synchronized (DBInterfaceChildren.GROUP_LOCK) {
                result = new DBInterfaceChildren().refreshGroups();
            }
            if (result.moved() > 0) System.out.println("Placed " + result.moved() + " child(ren) in a new group.");
            for (String child : result.unplaced()) {
                System.err.println("Warning: no room to move " + child + "; their group was left unchanged.");
            }
        } catch (RuntimeException e) {
            System.err.println("Warning: could not refresh child groups: " + e.getMessage());
        }
    }
}
