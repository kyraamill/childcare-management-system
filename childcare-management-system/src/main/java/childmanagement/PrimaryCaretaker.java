package childmanagement;

public class PrimaryCaretaker {
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String addressLine1;
    private String addressLine2;
    private String city;
    private String state;
    private String zipcode;
    private String username;
    /** true indicates the account is archived */
    private boolean archivedStatus;

    public PrimaryCaretaker(String firstName, String lastName, String email, String phone,
                            String addressLine1, String addressLine2, String city, String state,
                            String zipcode, String username) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.phone = phone;
        this.addressLine1 = addressLine1;
        this.addressLine2 = addressLine2;
        this.city = city;
        this.state = state;
        this.zipcode = zipcode;
        this.username = username;
        this.archivedStatus = false;
    }

    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getAddressLine1() { return addressLine1; }
    public String getAddressLine2() { return addressLine2; }
    public String getCity() { return city; }
    public String getState() { return state; }
    public String getZipcode() { return zipcode; }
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

    public void modifyAddress(String addressLine1, String addressLine2, String city, String state, String zipcode) {
        this.addressLine1 = addressLine1;
        this.addressLine2 = addressLine2;
        this.city = city;
        this.state = state;
        this.zipcode = zipcode;
    }

    /** Used by the database layer when loading a record. */
    void setArchivedStatus(boolean archivedStatus) { this.archivedStatus = archivedStatus; }
}
