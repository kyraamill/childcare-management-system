package childmanagement;

public class LoginCredentials {
    private String username;
    private String email;
    private String hashPassword;
    /** e.g. "admin", "staff", "primary caretaker" */
    private String role;

    /** @param hashPassword an already-hashed password (see PasswordHasher.hash) */
    public LoginCredentials(String username, String email, String hashPassword, String role) {
        this.username = username;
        this.email = email;
        this.hashPassword = hashPassword;
        this.role = role;
    }

    public String getUsername() { return username; }
    public String getEmail() { return email; }
    public String getHashPassword() { return hashPassword; }
    public String getRole() { return role; }

    public void setUsername(String username) { this.username = username; }
    public void setEmail(String email) { this.email = email; }
    public void setRole(String role) { this.role = role; }

    /** Invoked when the password of a user is changed. */
    public void changePassword(String newHash) {
        this.hashPassword = newHash;
    }

    /** Invoked when a staff member logs in. */
    public Staff retrieveStaffAccount(String username) {
        return new DBInterfaceStaff().retrieveStaff(username);
    }

    /** Invoked when a primary caretaker logs in. */
    public PrimaryCaretaker retrievePrimaryCaretakerAccount(String username) {
        return new DBInterfacePrimaryCaretakers().retrievePrimaryCaretakerByUsername(username);
    }
}
