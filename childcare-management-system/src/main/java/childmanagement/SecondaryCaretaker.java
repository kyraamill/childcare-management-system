package childmanagement;

public class SecondaryCaretaker {
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String addressLine1;
    private String addressLine2;
    private String city;
    private String state;
    private String zipcode;
    /** true indicates the record is archived */
    private boolean archivedStatus;

    public SecondaryCaretaker(String firstName, String lastName, String email, String phone,
                              String addressLine1, String addressLine2, String city, String state,
                              String zipcode) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.phone = phone;
        this.addressLine1 = addressLine1;
        this.addressLine2 = addressLine2;
        this.city = city;
        this.state = state;
        this.zipcode = zipcode;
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
    public boolean getArchivedStatus() { return archivedStatus; }

    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setEmail(String email) { this.email = email; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setAddressLine1(String addressLine1) { this.addressLine1 = addressLine1; }
    public void setAddressLine2(String addressLine2) { this.addressLine2 = addressLine2; }
    public void setCity(String city) { this.city = city; }
    public void setState(String state) { this.state = state; }
    public void setZipcode(String zipcode) { this.zipcode = zipcode; }

    /** Invoked when a record is archived. */
    public void changeArchivedStatus() {
        this.archivedStatus = true;
    }

    /** Used by the database layer when loading a record. */
    void setArchivedStatus(boolean archivedStatus) { this.archivedStatus = archivedStatus; }
}
