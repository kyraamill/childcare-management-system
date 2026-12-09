package childmanagement;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.HashMap;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;
import java.util.concurrent.ConcurrentHashMap;

/**
 * The back end's entry point. The front end (UI or web layer) calls these methods;
 * each one uses the DBInterface classes to read and write the database.
 */
public class ChildManagementMain {
    // Values stored in logincredentials.Role (enum 'Admin','Staff','Caretaker')
    public static final String ROLE_ADMIN = "Admin";
    public static final String ROLE_STAFF = "Staff";
    public static final String ROLE_PRIMARY_CARETAKER = "Caretaker";

    private final DBInterfaceLoginCredentials dbLogin;
    private final DBInterfaceChildren dbChildren;
    private final DBInterfacePrimaryCaretakers dbPrimaryCaretakers;
    private final DBInterfaceSecondaryCaretakers dbSecondaryCaretakers;
    private final DBInterfaceStaff dbStaff;
    private final DBInterfacePayments dbPayments;
    private final DBInterfaceAttendance dbAttendance;
    private final DBInterfaceChildRequests dbChildRequests;
    private final DBInterfaceUserRequests dbUserRequests;
    private final DBInterfaceChildToSecondaryCaretaker dbCaretakerAssignments;
    private final DBInterfaceMedications dbMedications;

    // Who is logged in is NOT stored here: one ChildManagementMain is shared by everyone using the
    // server, so a single "current user" field would mix people up. ApiServer keeps one session per
    // browser instead (see SessionManager and docs/SESSIONS.md) and passes the username in when needed.
    //
    // The collections below are shared by all requests, which the server handles on several threads
    // at once, so they use thread-safe versions (ConcurrentHashMap / synchronizedList).

    /**
     * Requests the administrator/staff has taken off the queue and not yet approved or rejected,
     * keyed by "first last" (lower case).
     */
    private final Map<String, ChildRequest> reviewingChildRequests = new ConcurrentHashMap<>();
    private final Map<String, UserRequest> reviewingUserRequests = new ConcurrentHashMap<>();

    /**
     * Approved "add" requests for primary caretakers and staff. Their records need a username,
     * so they are saved when createUserAccount supplies one (matched by email).
     */
    private final List<UserRequest> approvedAwaitingAccount = Collections.synchronizedList(new ArrayList<>());

    public ChildManagementMain() {
        dbLogin = new DBInterfaceLoginCredentials();
        dbChildren = new DBInterfaceChildren();
        dbPrimaryCaretakers = new DBInterfacePrimaryCaretakers();
        dbSecondaryCaretakers = new DBInterfaceSecondaryCaretakers();
        dbStaff = new DBInterfaceStaff();
        dbPayments = new DBInterfacePayments();
        dbAttendance = new DBInterfaceAttendance();
        dbChildRequests = new DBInterfaceChildRequests();
        dbUserRequests = new DBInterfaceUserRequests();
        dbCaretakerAssignments = new DBInterfaceChildToSecondaryCaretaker();
        dbMedications = new DBInterfaceMedications();
    }

    // ------------------------------------------------------------------
    // For all users
    // ------------------------------------------------------------------

    /**
     * Checks a username and password against the stored credentials. This only checks them;
     * remembering that the person is logged in is the session's job (ApiServer + SessionManager).
     * @return the account if the password is right and the account isn't archived, otherwise null
     */
    public LoginCredentials authenticate(String username, String password) {
        LoginCredentials credential = dbLogin.retrieveLoginCredential(username);
        if (credential == null
                || credential.getRole() == null
                || !PasswordHasher.verify(password, credential.getHashPassword())
                || isArchivedAccount(credential)) {
            return null;
        }
        return credential;
    }

    /** Like {@link #authenticate}, but also requires a particular role. */
    public boolean login(String username, String password, String userType) {
        LoginCredentials credential = authenticate(username, password);
        return credential != null && credential.getRole().equalsIgnoreCase(userType);
    }

    /** Archived staff members and caretakers keep their login row but can no longer sign in. */
    private boolean isArchivedAccount(LoginCredentials credential) {
        if (ROLE_STAFF.equalsIgnoreCase(credential.getRole())) {
            Staff staff = dbStaff.retrieveStaff(credential.getUsername());
            return staff != null && staff.getArchivedStatus();
        }
        if (ROLE_PRIMARY_CARETAKER.equalsIgnoreCase(credential.getRole())) {
            PrimaryCaretaker caretaker = dbPrimaryCaretakers.retrievePrimaryCaretakerByUsername(credential.getUsername());
            return caretaker != null && caretaker.getArchivedStatus();
        }
        return false;
    }

    /**
     * Changes a user's password (ApiServer passes the username from the caller's session).
     * @throws IllegalArgumentException if the old password is wrong or the new one is too short
     */
    public void changePassword(String username, String oldPassword, String newPassword) {
        LoginCredentials credential = dbLogin.retrieveLoginCredential(username);
        if (credential == null || !PasswordHasher.verify(oldPassword, credential.getHashPassword())) {
            throw new IllegalArgumentException("The old password is incorrect.");
        }
        if (newPassword == null || !newPassword.matches("(?s)(?=.*[A-Z])(?=.*[a-z])(?=.*[0-9]).{6,}")) {
            throw new IllegalArgumentException("The new password must be at least 6 characters and include an uppercase letter, a lowercase letter, and a number.");
        }
        if (PasswordHasher.verify(newPassword, credential.getHashPassword())) {
            throw new IllegalArgumentException("The new password must be different from the current one.");
        }
        credential.changePassword(PasswordHasher.hash(newPassword));
        dbLogin.updateLoginCredential(credential);
    }

    /** @return a username for a user after an admin approves their request, 
     * username is sent to user through email
    */
    public String GenerateUsername(String firstName, String lastName){
        // Math.min so one-letter names don't crash substring
        String f2 = firstName.trim().substring(0, Math.min(2, firstName.trim().length()));
        String l2 = lastName.trim().substring(0, Math.min(2, lastName.trim().length()));
        boolean exists = true;
        Random rand = new Random();
        String username = "";
        while(exists){
            username = CombineUsername(f2, l2, rand);
            // keep trying until no existing account has this username
            if(dbLogin.retrieveLoginCredential(username) == null){
                exists = false;
            }
        }

        return username;
    }

    private String CombineUsername(String f2, String l2, Random rand){
        int number = rand.nextInt((99 - 10) + 1) + 10;
        String username = f2 + l2 + String.valueOf(number);
        return username;
    }

    private static final String UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
    private static final String LOWER = "abcdefghijkmnpqrstuvwxyz";
    private static final String DIGITS = "23456789";
    private static final String SYMBOLS = "!@#$%&*?";
    private static final String ALL_CHARS = UPPER + LOWER + DIGITS + SYMBOLS;
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    /**
     * Generates a random 12-character password with at least one uppercase letter,
     * lowercase letter, digit and symbol. Look-alike characters (0/O, 1/l/I) are left out.
     * Hash it with PasswordHasher.hash before storing it.
     */
    public static String GeneratePassword() {
        return GeneratePassword(12);
    }

    public static String GeneratePassword(int length) {
        if (length < 4) throw new IllegalArgumentException("Password length must be at least 4");

        List<Character> chars = new ArrayList<>();
        chars.add(randomChar(UPPER));
        chars.add(randomChar(LOWER));
        chars.add(randomChar(DIGITS));
        chars.add(randomChar(SYMBOLS));
        while (chars.size() < length) {
            chars.add(randomChar(ALL_CHARS));
        }
        // Shuffle so the required characters aren't always at the start.
        Collections.shuffle(chars, SECURE_RANDOM);

        StringBuilder password = new StringBuilder(length);
        for (char c : chars) password.append(c);
        return password.toString();
    }

    private static char randomChar(String from) {
        return from.charAt(SECURE_RANDOM.nextInt(from.length()));
    }

    public LoginCredentials retrieveUserAccount(String username) {
        return dbLogin.retrieveLoginCredential(username);
    }

    // ------------------------------------------------------------------
    // Administrator's API calls
    // ------------------------------------------------------------------

    public Child retrieveChild(String firstName, String lastName) {
        return dbChildren.retrieveChild(firstName, lastName);
    }

    public Collection<Child> retrieveAllChildren() {
        return dbChildren.retrieveAllChildren();
    }

    public Collection<Child> retrieveChildrenByPrimaryCaretaker(String firstName, String lastName) {
        return dbChildren.retrieveChildrenByPrimaryCaretaker(firstName, lastName);
    }

    /**
     * Adds a request (to add or remove a child) to the queue for staff to review.
     * For a removal request, missing details (date of birth, group, caretaker) are copied from the
     * child's record, since childrequests requires them.
     */
    public void submitChildRequest(ChildRequest request) {
        if (ChildRequest.REMOVE.equals(request.getRequestType())) {
            Child child = dbChildren.retrieveChild(request.getFirstName(), request.getLastName());
            if (child == null) throw notFound("Child", request.getFirstName(), request.getLastName());
            if (request.getDateOfBirth() == null) request.setDateOfBirth(child.getDateOfBirth());
            request.setGroup(child.getGroup()); // the child's color group, e.g. "Blue Cubs"
            if (request.getPrimaryCaretakerFirstName() == null) {
                request.setPrimaryCaretakerFirstName(child.getPrimaryCaretakerFirstName());
                request.setPrimaryCaretakerLastName(child.getPrimaryCaretakerLastName());
            }
        }
        dbChildRequests.storeChildRequest(request);
    }

    /** Requests waiting to add or remove a user, oldest first. The queue is not changed. */
    public Collection<UserRequest> retrieveUserRequestQueue(String requestType) {
        return dbUserRequests.peekUserRequestsByType(requestType);
    }

    // ---- medications ----

    public List<Medication> retrieveMedications(String childFirstName, String childLastName) {
        return dbMedications.retrieveMedicationsByChild(childFirstName, childLastName);
    }

    public void addMedication(Medication medication) {
        if (dbChildren.retrieveChild(medication.getChildFirstName(), medication.getChildLastName()) == null) {
            throw notFound("Child", medication.getChildFirstName(), medication.getChildLastName());
        }
        dbMedications.storeMedication(medication);
    }

    /** Changes the directions, dosage and notes of a child's medication (matched by name). */
    public void updateMedication(Medication medication) {
        dbMedications.updateMedication(medication);
    }

    public void removeMedication(String childFirstName, String childLastName, String medicationName) {
        dbMedications.deleteMedication(childFirstName, childLastName, medicationName);
    }

    /** Adds a request (to add or remove a user) to the queue for the administrator to review. */
    public void submitUserRequest(UserRequest request) {
        dbUserRequests.storeUserRequest(request);
    }

    public void archivePrimaryCaretaker(String firstName, String lastName) {
        PrimaryCaretaker caretaker = dbPrimaryCaretakers.retrievePrimaryCaretaker(firstName, lastName);
        if (caretaker == null) throw notFound("Primary caretaker", firstName, lastName);
        caretaker.changeArchivedStatus();
        dbPrimaryCaretakers.updatePrimaryCaretaker(caretaker);
    }

    public void archiveSecondaryCaretaker(String firstName, String lastName) {
        SecondaryCaretaker caretaker = dbSecondaryCaretakers.retrieveSecondaryCaretaker(firstName, lastName);
        if (caretaker == null) throw notFound("Secondary caretaker", firstName, lastName);
        caretaker.changeArchivedStatus();
        dbSecondaryCaretakers.updateSecondaryCaretaker(caretaker);
    }

    public void archiveStaff(String username) {
        Staff staff = dbStaff.retrieveStaff(username);
        if (staff == null) throw new IllegalArgumentException("Staff member not found: " + username);
        staff.changeArchivedStatus();
        dbStaff.updateStaff(staff);
    }

    public Collection<Staff> retrieveAllStaff() {
        return dbStaff.retrieveAllStaff();
    }

    public Collection<PrimaryCaretaker> retrieveAllPrimaryCaretakers() {
        return dbPrimaryCaretakers.retrieveAllPrimaryCaretakers();
    }

    public Collection<SecondaryCaretaker> retrieveAllSecondaryCaretakers() {
        return dbSecondaryCaretakers.retrieveAllSecondaryCaretakers();
    }

    public Collection<Payment> retrieveAllPayments() {
        return dbPayments.retrieveAllPayments();
    }

    /**
     * Takes the oldest child request of the given type ("add" or "remove") off the queue.
     * Call approveChildRequest or rejectChildRequest with the child's name to finish with it.
     * @return the request, or null if the queue is empty
     */
    public ChildRequest retrieveNextChildRequest(String requestType) {
        ChildRequest request = dbChildRequests.retrieveChildRequestByType(requestType);
        if (request != null) {
            reviewingChildRequests.put(key(request.getFirstName(), request.getLastName()), request);
        }
        return request;
    }

    /**
     * Takes the oldest user request of the given type ("add" or "remove") off the queue.
     * Call approveUserRequest or rejectUserRequest with the person's name to finish with it.
     * @return the request, or null if the queue is empty
     */
    public UserRequest retrieveNextUserRequest(String requestType) {
        UserRequest request = dbUserRequests.retrieveUserRequestByType(requestType);
        if (request != null) {
            reviewingUserRequests.put(key(request.getFirstName(), request.getLastName()), request);
        }
        return request;
    }

    /** Returns the request being reviewed, including requests already taken off the queue. */
    public UserRequest retrieveUserRequestForDecision(String firstName, String lastName) {
        UserRequest request = reviewingUserRequests.get(key(firstName, lastName));
        return request != null ? request : dbUserRequests.retrieveUserRequest(firstName, lastName);
    }

    public Collection<Attendance> retrieveAllAttendance() {
        return dbAttendance.retrieveAllAttendance();
    }

    /**
     * Approves the waiting user request for this person (taken with retrieveNextUserRequest, or
     * still in the queue). "Removal" requests archive the matching record. "Add" requests for staff
     * and primary caretakers create the login (with a generated username and password) and the
     * record; secondary caretakers just get a record. The request is removed once it succeeds.
     *
     * @return for a new login, a map with "username" and the plain "password" (shown to the
     *         administrator once; only its hash is stored); otherwise null
     */
    public Map<String, String> approveUserRequest(String firstName, String lastName) {
        UserRequest request = reviewingUserRequests.remove(key(firstName, lastName));
        if (request == null) request = dbUserRequests.retrieveUserRequest(firstName, lastName);
        if (request == null) throw notFound("User request", firstName, lastName);

        // AccountType is e.g. "Staff", "Caretaker" (= primary caretaker) or "Secondary Caretaker"
        String type = request.getAccountType() == null ? "" : request.getAccountType().toLowerCase();
        boolean isSecondary = type.contains("secondary");
        boolean isStaff = !isSecondary && type.contains("staff");
        boolean isPrimary = !isSecondary && !isStaff;
        Map<String, String> newLogin = null;

        if (UserRequest.REMOVE.equals(request.getRequestType())) {
            if (isSecondary) {
                archiveSecondaryCaretaker(firstName, lastName);
            } else if (isPrimary) {
                archivePrimaryCaretaker(firstName, lastName);
            } else {
                Staff staff = findStaffByName(firstName, lastName);
                if (staff == null) throw notFound("Staff member", firstName, lastName);
                archiveStaff(staff.getUsername());
            }
        } else if (isSecondary) {
            dbSecondaryCaretakers.storeSecondaryCaretaker(new SecondaryCaretaker(
                    request.getFirstName(), request.getLastName(), request.getEmail(), request.getPhone(),
                    request.getAddressLine1(), request.getAddressLine2(), request.getCity(),
                    request.getState(), request.getZipCode()));
        } else {
            newLogin = createAccountFor(request, isStaff ? ROLE_STAFF : ROLE_PRIMARY_CARETAKER);
        }
        dbUserRequests.deleteUserRequest(request.getFirstName(), request.getLastName());
        return newLogin;
    }

    /** Creates the login and the staff / primary caretaker record for an approved "Add" request. */
    private Map<String, String> createAccountFor(UserRequest request, String role) {
        String username = GenerateUsername(request.getFirstName(), request.getLastName());
        String password = GeneratePassword();
        // temporary password: the user must replace it the first time they log in
        dbLogin.storeLoginCredential(new LoginCredentials(username, request.getEmail(),
                PasswordHasher.hash(password), role, true));
        try {
            if (ROLE_STAFF.equals(role)) {
                dbStaff.storeStaff(new Staff(request.getFirstName(), request.getLastName(), request.getEmail(),
                        request.getPhone(), username));
            } else {
                dbPrimaryCaretakers.storePrimaryCaretaker(new PrimaryCaretaker(
                        request.getFirstName(), request.getLastName(), request.getEmail(), request.getPhone(),
                        request.getAddressLine1(), request.getAddressLine2(), request.getCity(),
                        request.getState(), request.getZipCode(), username));
            }
        } catch (DatabaseException e) {
            dbLogin.deleteLoginCredential(username); // don't leave a login without a record
            throw e;
        }
        Map<String, String> login = new HashMap<>();
        login.put("username", username);
        login.put("password", password);
        return login;
    }

    /** Rejects (deletes) the waiting user request for this person. */
    public void rejectUserRequest(String firstName, String lastName) {
        UserRequest request = reviewingUserRequests.remove(key(firstName, lastName));
        if (request == null) request = dbUserRequests.retrieveUserRequest(firstName, lastName);
        if (request == null) {
            throw notFound("User request", firstName, lastName);
        }
        dbUserRequests.deleteUserRequest(firstName, lastName);
    }

    public Staff findStaffByName(String firstName, String lastName) {
        for (Staff s : dbStaff.retrieveAllStaff()) {
            if (s.getFirstName().equalsIgnoreCase(firstName) && s.getLastName().equalsIgnoreCase(lastName)) return s;
        }
        return null;
    }

    public PrimaryCaretaker retrievePrimaryCaretakerByUsername(String username) {
        return dbPrimaryCaretakers.retrievePrimaryCaretakerByUsername(username);
    }

    /** Updates a staff member's email and phone (and the email on their login). */
    public void updateStaffContact(String username, String email, String phone) {
        Staff staff = dbStaff.retrieveStaff(username);
        if (staff == null) throw new IllegalArgumentException("Staff member not found: " + username);
        staff.modifyEmail(email);
        staff.modifyPhone(phone);
        dbStaff.updateStaff(staff);
        updateLoginEmail(username, email);
    }

    /** Updates a primary caretaker's contact details (and the email on their login). */
    public void updatePrimaryCaretakerContact(String firstName, String lastName, String email, String phone,
                                              String addressLine1, String addressLine2, String city,
                                              String state, String zipcode) {
        PrimaryCaretaker caretaker = dbPrimaryCaretakers.retrievePrimaryCaretaker(firstName, lastName);
        if (caretaker == null) throw notFound("Primary caretaker", firstName, lastName);
        caretaker.modifyEmail(email);
        caretaker.modifyPhone(phone);
        caretaker.modifyAddress(addressLine1, addressLine2, city, state, zipcode);
        dbPrimaryCaretakers.updatePrimaryCaretaker(caretaker);
        updateLoginEmail(caretaker.getUsername(), email);
    }

    private void updateLoginEmail(String username, String email) {
        LoginCredentials login = dbLogin.retrieveLoginCredential(username);
        if (login != null && email != null && !email.equals(login.getEmail())) {
            login.setEmail(email);
            dbLogin.updateLoginCredential(login);
        }
    }

    /**
     * Stores the credentials (the password must already be hashed with PasswordHasher.hash).
     * If an approved request with the same email is waiting, its primary caretaker or staff record
     * is saved with this username.
     */
    public void createUserAccount(LoginCredentials credential) {
        dbLogin.storeLoginCredential(credential);

        UserRequest match = null;
        for (UserRequest r : approvedAwaitingAccount) {
            if (r.getEmail() != null && r.getEmail().equalsIgnoreCase(credential.getEmail())) {
                match = r;
                break;
            }
        }
        if (match == null) return;
        approvedAwaitingAccount.remove(match);

        if (ROLE_STAFF.equalsIgnoreCase(credential.getRole())) {
            dbStaff.storeStaff(new Staff(match.getFirstName(), match.getLastName(), match.getEmail(),
                    match.getPhone(), credential.getUsername()));
        } else {
            dbPrimaryCaretakers.storePrimaryCaretaker(new PrimaryCaretaker(
                    match.getFirstName(), match.getLastName(), match.getEmail(), match.getPhone(),
                    match.getAddressLine1(), match.getAddressLine2(), match.getCity(), match.getState(),
                    match.getZipCode(), credential.getUsername()));
        }
    }

    public void removeUserAccount(String username) {
        dbLogin.deleteLoginCredential(username);
    }

    // ------------------------------------------------------------------
    // Staff and caretaker API calls
    // ------------------------------------------------------------------

    public Collection<Attendance> retrieveAttendanceByChild(String firstName, String lastName) {
        return dbAttendance.retrieveAttendanceByChild(firstName, lastName);
    }

    public Collection<Attendance> retrieveAttendanceByDate(LocalDate date) {
        return dbAttendance.retrieveAttendanceByDate(date);
    }

    public void updatePayment(Payment payment) {
        dbPayments.updatePayment(payment);
    }

    public void deletePayment(int paymentID) {
        dbPayments.deletePayment(paymentID);
    }

    public Collection<Payment> retrievePaymentsByChild(String firstName, String lastName) {
        return dbPayments.retrievePaymentsByChild(firstName, lastName);
    }

    /** Payments that are not fully paid (status is anything other than "paid"). */
    public Collection<Payment> retrieveOutstandingPayments() {
        List<Payment> outstanding = new ArrayList<>();
        for (Payment p : dbPayments.retrieveAllPayments()) {
            if (!"paid".equalsIgnoreCase(p.getStatus())) outstanding.add(p);
        }
        return outstanding;
    }

    // ------------------------------------------------------------------
    // Staff's API calls
    // ------------------------------------------------------------------

    /**
     * Approves a child request previously taken with retrieveNextChildRequest.
     * "add" saves a new Child (any medicationInfo becomes one Medication entry);
     * "remove" archives the child.
     */
    public void approveChildRequest(String firstName, String lastName) {
        ChildRequest request = reviewingChildRequests.remove(key(firstName, lastName));
        if (request == null) request = dbChildRequests.retrieveChildRequest(firstName, lastName);
        if (request == null) throw notFound("Child request", firstName, lastName);

        if (ChildRequest.REMOVE.equals(request.getRequestType())) {
            dbChildren.archiveChild(request.getFirstName(), request.getLastName());
        } else {
            // Put the child in the first color group of their age band that has room.
            synchronized (DBInterfaceChildren.GROUP_LOCK) {
                String band = AgeGroups.bandFor(request.getDateOfBirth());
                String group = band == null ? null
                        : AgeGroups.firstWithRoom(band, dbChildren.countActiveChildrenByGroup());
                if (band != null && group == null) {
                    // Put the request back so staff can approve it once a place opens up.
                    reviewingChildRequests.put(key(firstName, lastName), request);
                    throw new IllegalArgumentException("All " + AgeGroups.COLORS.size() + " " + band
                            + " groups are full (" + AgeGroups.maxSize(band) + " children each), so "
                            + request.getFirstName() + " " + request.getLastName() + " can't be added yet.");
                }
                dbChildren.storeChild(new Child(request.getFirstName(), request.getLastName(),
                        request.getPrimaryCaretakerFirstName(), request.getPrimaryCaretakerLastName(),
                        request.getDateOfBirth(), medicationsFromRequest(request), group));
            }
        }
        dbChildRequests.deleteChildRequest(request.getFirstName(), request.getLastName());
    }

    /**
     * MedicationInfo holds the medications the caretaker entered, as a JSON array of
     * {name, dosage, directions, notes} (written by the front end). Older rows may hold plain
     * text instead, which becomes a single medication.
     */
    @SuppressWarnings("unchecked")
    private static List<Medication> medicationsFromRequest(ChildRequest request) {
        List<Medication> medications = new ArrayList<>();
        String info = request.getMedicationInfo();
        if (info == null || info.trim().isEmpty()) return medications;

        Object parsed = null;
        if (info.trim().startsWith("[")) {
            try {
                parsed = Json.parse(info);
            } catch (IllegalArgumentException e) {
                parsed = null; // not valid JSON; treat as text below
            }
        }
        if (parsed instanceof List<?> list) {
            for (Object item : list) {
                if (!(item instanceof Map<?, ?>)) continue;
                Map<String, Object> m = (Map<String, Object>) item;
                String name = text(m.get("name"));
                if (name.isEmpty()) continue;
                medications.add(new Medication(request.getFirstName(), request.getLastName(),
                        name.length() <= 50 ? name : name.substring(0, 50), // medications.Name is varchar(50)
                        text(m.get("directions")), text(m.get("dosage")), text(m.get("notes"))));
            }
        } else {
            String name = info.trim().length() <= 50 ? info.trim() : info.trim().substring(0, 50);
            medications.add(new Medication(request.getFirstName(), request.getLastName(), name,
                    info.trim(), "", "From admission request"));
        }
        return medications;
    }

    private static String text(Object value) {
        return value == null ? "" : String.valueOf(value).trim();
    }

    /** Rejects (deletes) the waiting child request for this child. */
    public void rejectChildRequest(String firstName, String lastName) {
        reviewingChildRequests.remove(key(firstName, lastName));
        if (dbChildRequests.retrieveChildRequest(firstName, lastName) == null) {
            throw notFound("Child request", firstName, lastName);
        }
        dbChildRequests.deleteChildRequest(firstName, lastName);
    }

    /** Requests waiting to add a child, oldest first. The queue is not changed. */
    public Collection<ChildRequest> retrieveAddChildQueue() {
        return dbChildRequests.peekChildRequestsByType(ChildRequest.ADD);
    }

    /** Requests waiting to remove a child, oldest first. The queue is not changed. */
    public Collection<ChildRequest> retrieveRemoveChildQueue() {
        return dbChildRequests.peekChildRequestsByType(ChildRequest.REMOVE);
    }

    /** Stores a new attendance record; its attendanceID is filled in. */
    public void recordDropOff(Attendance attendance) {
        dbAttendance.storeAttendanceRecord(attendance);
    }

    /**
     * Records the pick-up on an existing attendance record. The pick-up person's name and time
     * come from the attendance argument (the time defaults to now if not set).
     */
    public void recordPickUp(int attendanceID, Attendance attendance) {
        Attendance record = dbAttendance.retrieveAttendanceRecord(attendanceID);
        if (record == null) throw new IllegalArgumentException("Attendance record not found: " + attendanceID);
        LocalDateTime pickUpTime = attendance.getPickUpTime() != null ? attendance.getPickUpTime()
                : LocalDateTime.now();
        record.updateAttendance(attendance.getPickUpFirstName(), attendance.getPickUpLastName(), pickUpTime);
        dbAttendance.updateAttendanceRecord(record);
    }

    public Payment retrievePayment(int paymentID) {
        return dbPayments.retrievePayment(paymentID);
    }

    /** Stores a new payment record; its paymentID is filled in. */
    public void createPayment(Payment payment) {
        dbPayments.storePayment(payment);
    }

    /**
     * Applies a caretaker's payment to one payment record (bill), chosen by its paymentID.
     * The record becomes "Paid" if this pays it off, otherwise "Partial"; PaidAt is set to now.
     * @return the updated payment record
     * @throws IllegalArgumentException if the record doesn't exist, or the amount is not positive
     *         or is more than what is still owed on that record
     */
    public Payment makePayment(int paymentID, double amount) {
        Payment payment = dbPayments.retrievePayment(paymentID);
        if (payment == null) throw new IllegalArgumentException("Payment record not found: " + paymentID);
        long owedCents = Math.round((payment.getAmountDue() - payment.getAmountPaid()) * 100);
        if (owedCents <= 0) throw new IllegalArgumentException("This bill is already paid.");
        if (Math.round(amount * 100) > owedCents) {
            throw new IllegalArgumentException(String.format("Payment is more than the $%.2f still owed on this bill.",
                    owedCents / 100.0));
        }
        payment.updateAmountPaid(amount); // also rejects amounts <= 0
        payment.updateStatus(Math.round(amount * 100) == owedCents ? "Paid" : "Partial");
        payment.updatePaidAt(LocalDateTime.now());
        dbPayments.updatePayment(payment);
        return payment;
    }

    // ------------------------------------------------------------------
    // Caretaker's API calls
    // ------------------------------------------------------------------

    public void assignSecondaryCaretaker(String childFirstName, String childLastName,
                                         String caretakerFirstName, String caretakerLastName) {
        if (dbChildren.retrieveChild(childFirstName, childLastName) == null) {
            throw notFound("Child", childFirstName, childLastName);
        }
        if (dbSecondaryCaretakers.retrieveSecondaryCaretaker(caretakerFirstName, caretakerLastName) == null) {
            throw notFound("Secondary caretaker", caretakerFirstName, caretakerLastName);
        }
        dbCaretakerAssignments.storeCaretakerAssignment(new ChildToSecondaryCaretaker(
                childFirstName, childLastName, caretakerFirstName, caretakerLastName));
    }

    /**
     * Authorizes a secondary caretaker for a child, creating their secondary caretaker record first
     * if they don't have one yet.
     */
    public void addSecondaryCaretakerToChild(String childFirstName, String childLastName, SecondaryCaretaker caretaker) {
        if (dbSecondaryCaretakers.retrieveSecondaryCaretaker(caretaker.getFirstName(), caretaker.getLastName()) == null) {
            dbSecondaryCaretakers.storeSecondaryCaretaker(caretaker);
        }
        assignSecondaryCaretaker(childFirstName, childLastName, caretaker.getFirstName(), caretaker.getLastName());
    }

    /**
     * Names of the active primary caretakers who have an account, other than the one asking, so a
     * caretaker can pick one as a secondary caretaker instead of typing their details in.
     * Only names are returned: contact details stay private.
     */
    public List<Map<String, String>> retrieveLinkablePrimaryCaretakers(String excludeFirstName, String excludeLastName) {
        List<Map<String, String>> names = new ArrayList<>();
        for (PrimaryCaretaker p : dbPrimaryCaretakers.retrieveActivePrimaryCaretakers()) {
            if (p.getUsername() == null || p.getUsername().isBlank()) continue;
            if (key(p.getFirstName(), p.getLastName()).equals(key(excludeFirstName, excludeLastName))) continue;
            Map<String, String> name = new LinkedHashMap<>();
            name.put("firstName", p.getFirstName());
            name.put("lastName", p.getLastName());
            names.add(name);
        }
        return names;
    }

    /**
     * Authorizes an existing primary caretaker (one with an account) as a secondary caretaker for
     * a child, filling in their secondary caretaker record from their primary caretaker details.
     */
    public void addPrimaryCaretakerToChild(String childFirstName, String childLastName,
                                           String caretakerFirstName, String caretakerLastName) {
        PrimaryCaretaker p = dbPrimaryCaretakers.retrievePrimaryCaretaker(caretakerFirstName, caretakerLastName);
        if (p == null || p.getArchivedStatus() || p.getUsername() == null || p.getUsername().isBlank()) {
            throw notFound("Primary caretaker account", caretakerFirstName, caretakerLastName);
        }
        Child child = dbChildren.retrieveChild(childFirstName, childLastName);
        if (child != null && key(child.getPrimaryCaretakerFirstName(), child.getPrimaryCaretakerLastName())
                .equals(key(p.getFirstName(), p.getLastName()))) {
            throw new IllegalArgumentException(p.getFirstName() + " " + p.getLastName()
                    + " is already this child's primary caretaker");
        }
        addSecondaryCaretakerToChild(childFirstName, childLastName, new SecondaryCaretaker(
                p.getFirstName(), p.getLastName(), p.getEmail(), p.getPhone(), p.getAddressLine1(),
                p.getAddressLine2(), p.getCity(), p.getState(), p.getZipcode()));
    }

    public void removeSecondaryCaretaker(String childFirstName, String childLastName,
                                         String caretakerFirstName, String caretakerLastName) {
        dbCaretakerAssignments.deleteCaretakerAssignment(
                childFirstName, childLastName, caretakerFirstName, caretakerLastName);
    }

    public Collection<SecondaryCaretaker> retrieveCaretakersByChild(String childFirstName, String childLastName) {
        return dbCaretakerAssignments.retrieveCaretakersByChild(childFirstName, childLastName);
    }

    // ------------------------------------------------------------------
    // helpers
    // ------------------------------------------------------------------

    private static String key(String firstName, String lastName) {
        return (firstName + " " + lastName).trim().toLowerCase();
    }

    private static IllegalArgumentException notFound(String what, String firstName, String lastName) {
        return new IllegalArgumentException(what + " not found: " + firstName + " " + lastName);
    }

    /**
     * Checks that the database can be reached. Tables are created with database/schema.sql in
     * MySQL Workbench (see database/README.md). Configure with -Ddb.url, -Ddb.user, -Ddb.password.
     */
    public static void main(String[] args) {
        int children = new ChildManagementMain().retrieveAllChildren().size();
        System.out.println("Connected to the database (" + children + " child records).");
    }
}
