package childmanagement;

/** A medication a child takes. One child can have many medications. */
public class Medication {
    private String childFirstName;
    private String childLastName;
    private String name;
    private String directions;
    private String dosage;
    private String notes;

    public Medication(String childFirstName, String childLastName, String name,
                      String directions, String dosage, String notes) {
        this.childFirstName = childFirstName;
        this.childLastName = childLastName;
        this.name = name;
        this.directions = directions;
        this.dosage = dosage;
        this.notes = notes;
    }

    public String getChildFirstName() { return childFirstName; }
    public String getChildLastName() { return childLastName; }
    public String getName() { return name; }
    public String getDirections() { return directions; }
    public String getDosage() { return dosage; }
    public String getNotes() { return notes; }

    public void setChildFirstName(String childFirstName) { this.childFirstName = childFirstName; }
    public void setChildLastName(String childLastName) { this.childLastName = childLastName; }
    public void setName(String name) { this.name = name; }
    public void setDirections(String directions) { this.directions = directions; }
    public void setDosage(String dosage) { this.dosage = dosage; }
    public void setNotes(String notes) { this.notes = notes; }

    @Override
    public String toString() {
        return name + " (" + dosage + "): " + directions;
    }
}
