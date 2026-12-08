package childmanagement;

import java.time.LocalDate;

/** A request to add or remove a child, waiting in the queue for staff review. */
public class ChildRequest {
    // Values stored in childrequests.RequestType (enum 'Add','Removal')
    public static final String ADD = "Add";
    public static final String REMOVE = "Removal";

    private String firstName;
    private String lastName;
    private String primaryCaretakerFirstName;
    private String primaryCaretakerLastName;
    private LocalDate dateOfBirth;
    private String medicationInfo;
    private String group;
    /** ADD or REMOVE */
    private String requestType;
    private String removalReason;

    public ChildRequest(String firstName, String lastName,
                        String primaryCaretakerFirstName, String primaryCaretakerLastName,
                        LocalDate dateOfBirth, String medicationInfo,
                        String requestType, String removalReason) {
        this(firstName, lastName, primaryCaretakerFirstName, primaryCaretakerLastName, dateOfBirth,
                medicationInfo, null, requestType, removalReason);
    }

    public ChildRequest(String firstName, String lastName,
                        String primaryCaretakerFirstName, String primaryCaretakerLastName,
                        LocalDate dateOfBirth, String medicationInfo, String group,
                        String requestType, String removalReason) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.primaryCaretakerFirstName = primaryCaretakerFirstName;
        this.primaryCaretakerLastName = primaryCaretakerLastName;
        this.dateOfBirth = dateOfBirth;
        this.medicationInfo = medicationInfo;
        this.group = group;
        this.requestType = normalizeRequestType(requestType);
        this.removalReason = removalReason;
    }

    /**
     * Turns "add"/"remove"/"removal" (any case) into ADD or REMOVE, the values the database accepts.
     * Shared with UserRequest, which uses the same values.
     */
    static String normalizeRequestType(String type) {
        if (type == null) return null;
        String t = type.trim().toLowerCase();
        if (t.equals("add")) return ADD;
        if (t.equals("remove") || t.equals("removal")) return REMOVE;
        throw new IllegalArgumentException("Request type must be \"Add\" or \"Removal\", not \"" + type + "\"");
    }

    /**
     * For a removal request, the child's color group (e.g. "Blue Cubs"). For an add request, the age
     * band the child will join (e.g. "Cubs"), worked out from the date of birth; the color group is
     * chosen when staff approve. A group the client sent is ignored when the date of birth is known.
     */
    public String getGroup() {
        if (dateOfBirth == null) return group;
        String band = AgeGroups.bandFor(dateOfBirth);
        return AgeGroups.isGroupIn(group, band) ? group : band;
    }
    public void setGroup(String group) { this.group = group; }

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
    public void setRequestType(String requestType) { this.requestType = normalizeRequestType(requestType); }
    public void setRemovalReason(String removalReason) { this.removalReason = removalReason; }
}
