package childmanagement;

import java.time.LocalDate;

/** A request to add or remove a child, waiting in the queue for staff review. */
public class ChildRequest {
    public static final String ADD = "add";
    public static final String REMOVE = "remove";

    private String firstName;
    private String lastName;
    private String primaryCaretakerFirstName;
    private String primaryCaretakerLastName;
    private LocalDate dateOfBirth;
    private String medicationInfo;
    /** "add" or "remove" */
    private String requestType;
    private String removalReason;

    public ChildRequest(String firstName, String lastName,
                        String primaryCaretakerFirstName, String primaryCaretakerLastName,
                        LocalDate dateOfBirth, String medicationInfo,
                        String requestType, String removalReason) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.primaryCaretakerFirstName = primaryCaretakerFirstName;
        this.primaryCaretakerLastName = primaryCaretakerLastName;
        this.dateOfBirth = dateOfBirth;
        this.medicationInfo = medicationInfo;
        this.requestType = requestType;
        this.removalReason = removalReason;
    }

    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getPrimaryCaretakerFirstName() { return primaryCaretakerFirstName; }
    public String getPrimaryCaretakerLastName() { return primaryCaretakerLastName; }
    public LocalDate getDateOfBirth() { return dateOfBirth; }
    public String getMedicationInfo() { return medicationInfo; }
    public String getRequestType() { return requestType; }
    public String getRemovalReason() { return removalReason; }

    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setPrimaryCaretakerFirstName(String v) { this.primaryCaretakerFirstName = v; }
    public void setPrimaryCaretakerLastName(String v) { this.primaryCaretakerLastName = v; }
    public void setDateOfBirth(LocalDate dateOfBirth) { this.dateOfBirth = dateOfBirth; }
    public void setMedicationInfo(String medicationInfo) { this.medicationInfo = medicationInfo; }
    public void setRequestType(String requestType) { this.requestType = requestType; }
    public void setRemovalReason(String removalReason) { this.removalReason = removalReason; }
}
