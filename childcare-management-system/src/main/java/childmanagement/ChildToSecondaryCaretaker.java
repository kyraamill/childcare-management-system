package childmanagement;

/** Links a child to one of their secondary caretakers. */
public class ChildToSecondaryCaretaker {
    private String childFirstName;
    private String childLastName;
    private String secondaryCaretakerFirstName;
    private String secondaryCaretakerLastName;

    public ChildToSecondaryCaretaker(String childFirstName, String childLastName,
                                     String secondaryCaretakerFirstName, String secondaryCaretakerLastName) {
        this.childFirstName = childFirstName;
        this.childLastName = childLastName;
        this.secondaryCaretakerFirstName = secondaryCaretakerFirstName;
        this.secondaryCaretakerLastName = secondaryCaretakerLastName;
    }

    public String getChildFirstName() { return childFirstName; }
    public String getChildLastName() { return childLastName; }
    public String getSecondaryCaretakerFirstName() { return secondaryCaretakerFirstName; }
    public String getSecondaryCaretakerLastName() { return secondaryCaretakerLastName; }

    public void setChildFirstName(String v) { this.childFirstName = v; }
    public void setChildLastName(String v) { this.childLastName = v; }
    public void setSecondaryCaretakerFirstName(String v) { this.secondaryCaretakerFirstName = v; }
    public void setSecondaryCaretakerLastName(String v) { this.secondaryCaretakerLastName = v; }
}
