package childmanagement;

public class Staff {
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String username;
    /** true indicates the record is archived */
    private boolean archivedStatus;

    public Staff(String firstName, String lastName, String email, String phone, String username) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.phone = phone;
        this.username = username;
        this.archivedStatus = false;
    }

    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getUsername() { return username; }
    public boolean getArchivedStatus() { return archivedStatus; }

    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setUsername(String username) { this.username = username; }

    /** Invoked when an account is archived. */
    public void changeArchivedStatus() {
        this.archivedStatus = true;
    }

    public void modifyEmail(String newEmail) { this.email = newEmail; }

    public void modifyPhone(String newPhone) { this.phone = newPhone; }

    /** Used by the database layer when loading a record. */
    void setArchivedStatus(boolean archivedStatus) { this.archivedStatus = archivedStatus; }
}
