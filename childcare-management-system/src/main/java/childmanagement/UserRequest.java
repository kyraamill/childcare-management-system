package childmanagement;

/** A request to add or remove a user account, waiting in the queue for administrator review. */
public class UserRequest {
    // Values stored in userrequests.RequestType (enum 'Add','Removal')
    public static final String ADD = ChildRequest.ADD;
    public static final String REMOVE = ChildRequest.REMOVE;

    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String addressLine1;
    private String addressLine2;
    private String city;
    private String state;
    private String zipCode;
    /** e.g. "primary caretaker", "secondary caretaker", "staff" */
    private String accountType;
    /** "add" or "remove" */
    private String requestType;
    private String removalReason;

    public UserRequest(String firstName, String lastName, String email, String phone,
                       String addressLine1, String addressLine2, String city, String state,
                       String zipCode, String accountType, String requestType, String removalReason) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.email = email;
        this.phone = phone;
        this.addressLine1 = addressLine1;
        this.addressLine2 = addressLine2;
        this.city = city;
        this.state = state;
        this.zipCode = zipCode;
        this.accountType = accountType;
        this.requestType = ChildRequest.normalizeRequestType(requestType);
        this.removalReason = removalReason;
    }

    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getEmail() { return email; }
    public String getPhone() { return phone; }
    public String getAddressLine1() { return addressLine1; }
    public String getAddressLine2() { return addressLine2; }
    public String getCity() { return city; }
    public String getState() { return state; }
    public String getZipCode() { return zipCode; }
    public String getAccountType() { return accountType; }
    public String getRequestType() { return requestType; }
    public String getRemovalReason() { return removalReason; }

    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setEmail(String email) { this.email = email; }
    public void setPhone(String phone) { this.phone = phone; }
    public void setAddressLine1(String addressLine1) { this.addressLine1 = addressLine1; }
    public void setAddressLine2(String addressLine2) { this.addressLine2 = addressLine2; }
    public void setCity(String city) { this.city = city; }
    public void setState(String state) { this.state = state; }
    public void setZipCode(String zipCode) { this.zipCode = zipCode; }
    public void setAccountType(String accountType) { this.accountType = accountType; }
    public void setRequestType(String requestType) { this.requestType = ChildRequest.normalizeRequestType(requestType); }
    public void setRemovalReason(String removalReason) { this.removalReason = removalReason; }
}
