package childmanagement;

import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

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

    /** The user who is currently logged in, or null. */
    private LoginCredentials currentUser;

    /**
     * Requests the administrator/staff has taken off the queue and not yet approved or rejected,
     * keyed by "first last" (lower case).
     */
    private final Map<String, ChildRequest> reviewingChildRequests = new HashMap<>();
    private final Map<String, UserRequest> reviewingUserRequests = new HashMap<>();

    /**
     * Approved "add" requests for primary caretakers and staff. Their records need a username,
     * so they are saved when createUserAccount supplies one (matched by email).
     */
    private final List<UserRequest> approvedAwaitingAccount = new ArrayList<>();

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
     * Checks the username, password and user type (role) against the stored credentials.
     * @return true if they match; the user is then recorded as logged in
     */
    public boolean login(String username, String password, String userType) {
        LoginCredentials credential = dbLogin.retrieveLoginCredential(username);
        if (credential == null
                || credential.getRole() == null
                || !credential.getRole().equalsIgnoreCase(userType)
                || !PasswordHasher.verify(password, credential.getHashPassword())) {
            return false;
        }
        currentUser = credential;
        return true;
    }

    public void logout() {
        currentUser = null;
    }

    /** @return a username for a user after an admin approves their request, 
     * username is sent to user through email
    */
    public String GenerateUsername(String firstName, String lastName){
        String f2 = firstName.substring(0, 2);
        String l2 = lastName.substring(0, 2);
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

    /** @return the logged-in user's credentials, or null if no one is logged in */
    public LoginCredentials getCurrentUser() {
        return currentUser;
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
            if (request.getGroup() == null) request.setGroup(child.getGroup());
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

    public Collection<Attendance> retrieveAllAttendance() {
        return dbAttendance.retrieveAllAttendance();
    }

    /**
     * Approves a user request previously taken with retrieveNextUserRequest.
     * "remove" requests archive the matching record. "add" requests for secondary caretakers are
     * saved immediately; for primary caretakers and staff the record is saved when
     * createUserAccount is called with their new credentials.
     */
    public void approveUserRequest(String firstName, String lastName) {
        UserRequest request = reviewingUserRequests.remove(key(firstName, lastName));
        if (request == null) throw notUnderReview("User request", firstName, lastName);

        // AccountType is e.g. "Staff", "Caretaker" (= primary caretaker) or "Secondary Caretaker"
        String type = request.getAccountType() == null ? "" : request.getAccountType().toLowerCase();
        boolean isSecondary = type.contains("secondary");
        boolean isStaff = !isSecondary && type.contains("staff");
        boolean isPrimary = !isSecondary && !isStaff;

        if (UserRequest.REMOVE.equals(request.getRequestType())) {
            if (isSecondary) {
                archiveSecondaryCaretaker(firstName, lastName);
            } else if (isPrimary) {
                archivePrimaryCaretaker(firstName, lastName);
            } else {
                for (Staff s : dbStaff.retrieveAllStaff()) {
                    if (s.getFirstName().equalsIgnoreCase(firstName) && s.getLastName().equalsIgnoreCase(lastName)) {
                        archiveStaff(s.getUsername());
                        return;
                    }
                }
                throw notFound("Staff member", firstName, lastName);
            }
        } else if (isSecondary) {
            dbSecondaryCaretakers.storeSecondaryCaretaker(new SecondaryCaretaker(
                    request.getFirstName(), request.getLastName(), request.getEmail(), request.getPhone(),
                    request.getAddressLine1(), request.getAddressLine2(), request.getCity(),
                    request.getState(), request.getZipCode()));
        } else {
            approvedAwaitingAccount.add(request);
        }
    }

    /** Rejects a user request previously taken with retrieveNextUserRequest. */
    public void rejectUserRequest(String firstName, String lastName) {
        if (reviewingUserRequests.remove(key(firstName, lastName)) == null) {
            throw notUnderReview("User request", firstName, lastName);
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
        if (request == null) throw notUnderReview("Child request", firstName, lastName);

        if (ChildRequest.REMOVE.equals(request.getRequestType())) {
            dbChildren.archiveChild(firstName, lastName);
            return;
        }
        // medications.Name is varchar(50), so the free-text info goes in Directions/Notes.
        List<Medication> medications = new ArrayList<>();
        String info = request.getMedicationInfo();
        if (info != null && !info.trim().isEmpty()) {
            String name = info.trim().length() <= 50 ? info.trim() : info.trim().substring(0, 50);
            medications.add(new Medication(request.getFirstName(), request.getLastName(), name,
                    info.trim(), "", "From admission request"));
        }
        dbChildren.storeChild(new Child(request.getFirstName(), request.getLastName(),
                request.getPrimaryCaretakerFirstName(), request.getPrimaryCaretakerLastName(),
                request.getDateOfBirth(), medications, request.getGroup()));
    }

    /** Rejects a child request previously taken with retrieveNextChildRequest. */
    public void rejectChildRequest(String firstName, String lastName) {
        if (reviewingChildRequests.remove(key(firstName, lastName)) == null) {
            throw notUnderReview("Child request", firstName, lastName);
        }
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

    /** Stores a new payment record; its paymentID is filled in. */
    public void createPayment(Payment payment) {
        dbPayments.storePayment(payment);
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

    private static IllegalStateException notUnderReview(String what, String firstName, String lastName) {
        return new IllegalStateException(what + " for " + firstName + " " + lastName
                + " has not been retrieved for review (use the retrieveNext... method first)");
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
