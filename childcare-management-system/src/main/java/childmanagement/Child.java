package childmanagement;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

public class Child {
    private String firstName;
    private String lastName;
    private String primaryCaretakerFirstName;
    private String primaryCaretakerLastName;
    private LocalDate dateOfBirth;
    private List<Medication> medications;
    private String group;
    /** true indicates the child is archived */
    private boolean archivedStatus;

    public Child(String firstName, String lastName,
                 String primaryCaretakerFirstName, String primaryCaretakerLastName,
                 LocalDate dateOfBirth, List<Medication> medications, String group) {
        this.firstName = firstName;
        this.lastName = lastName;
        this.primaryCaretakerFirstName = primaryCaretakerFirstName;
        this.primaryCaretakerLastName = primaryCaretakerLastName;
        this.dateOfBirth = dateOfBirth;
        this.medications = medications == null ? new ArrayList<>() : new ArrayList<>(medications);
        this.group = group;
        this.archivedStatus = false;
    }

    public String getFirstName() { return firstName; }
    public String getLastName() { return lastName; }
    public String getPrimaryCaretakerFirstName() { return primaryCaretakerFirstName; }
    public String getPrimaryCaretakerLastName() { return primaryCaretakerLastName; }
    public LocalDate getDateOfBirth() { return dateOfBirth; }
    public List<Medication> getMedications() { return medications; }
    /** Worked out from the date of birth, so it stays right as the child gets older. */
    public String getGroup() {
        return dateOfBirth != null ? AgeGroups.groupFor(dateOfBirth) : group;
    }
    public boolean getArchivedStatus() { return archivedStatus; }

    public void setFirstName(String firstName) { this.firstName = firstName; }
    public void setLastName(String lastName) { this.lastName = lastName; }
    public void setPrimaryCaretakerFirstName(String v) { this.primaryCaretakerFirstName = v; }
    public void setPrimaryCaretakerLastName(String v) { this.primaryCaretakerLastName = v; }
    public void setDateOfBirth(LocalDate dateOfBirth) { this.dateOfBirth = dateOfBirth; }
    public void setMedications(List<Medication> medications) {
        this.medications = medications == null ? new ArrayList<>() : new ArrayList<>(medications);
    }
    public void setGroup(String group) { this.group = group; }

    /** Invoked when a child is archived. */
    public void changeArchivedStatus() {
        this.archivedStatus = true;
    }

    /** Used by the database layer when loading a record. */
    void setArchivedStatus(boolean archivedStatus) { this.archivedStatus = archivedStatus; }
}
