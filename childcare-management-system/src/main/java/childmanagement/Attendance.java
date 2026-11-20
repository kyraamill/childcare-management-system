package childmanagement;

import java.time.LocalDateTime;

public class Attendance {
    public static final String STATUS_DROPPED_OFF = "Present";   // attendancerecord.Status values
    public static final String STATUS_PICKED_UP = "Picked Up";

    private int attendanceID;
    private String childFirstName;
    private String childLastName;
    private LocalDateTime dropOffTime;
    private LocalDateTime pickUpTime;
    private String status;
    private String dropOffFirstName;
    private String dropOffLastName;
    private String pickUpFirstName;
    private String pickUpLastName;
    private String staffUsername;

    /** For a new drop-off. attendanceID is assigned by the database when the record is stored. */
    public Attendance(String childFirstName, String childLastName, LocalDateTime dropOffTime,
                      String dropOffFirstName, String dropOffLastName, String staffUsername) {
        this(0, childFirstName, childLastName, dropOffTime, null, STATUS_DROPPED_OFF,
                dropOffFirstName, dropOffLastName, null, null, staffUsername);
    }

    public Attendance(int attendanceID, String childFirstName, String childLastName,
                      LocalDateTime dropOffTime, LocalDateTime pickUpTime, String status,
                      String dropOffFirstName, String dropOffLastName,
                      String pickUpFirstName, String pickUpLastName, String staffUsername) {
        this.attendanceID = attendanceID;
        this.childFirstName = childFirstName;
        this.childLastName = childLastName;
        this.dropOffTime = dropOffTime;
        this.pickUpTime = pickUpTime;
        this.status = status;
        this.dropOffFirstName = dropOffFirstName;
        this.dropOffLastName = dropOffLastName;
        this.pickUpFirstName = pickUpFirstName;
        this.pickUpLastName = pickUpLastName;
        this.staffUsername = staffUsername;
    }

    public int getAttendanceID() { return attendanceID; }
    public String getChildFirstName() { return childFirstName; }
    public String getChildLastName() { return childLastName; }
    public LocalDateTime getDropOffTime() { return dropOffTime; }
    public LocalDateTime getPickUpTime() { return pickUpTime; }
    public String getStatus() { return status; }
    public String getDropOffFirstName() { return dropOffFirstName; }
    public String getDropOffLastName() { return dropOffLastName; }
    public String getPickUpFirstName() { return pickUpFirstName; }
    public String getPickUpLastName() { return pickUpLastName; }
    public String getStaffUsername() { return staffUsername; }

    void setAttendanceID(int attendanceID) { this.attendanceID = attendanceID; }
    public void setStatus(String status) { this.status = status; }
    public void setStaffUsername(String staffUsername) { this.staffUsername = staffUsername; }

    /**
     * Invoked when a child is recorded as picked up. Records who picked the child up
     * and when, and changes the status.
     */
    public void updateAttendance(String firstName, String lastName, LocalDateTime pickUpTime) {
        this.pickUpFirstName = firstName;
        this.pickUpLastName = lastName;
        this.pickUpTime = pickUpTime;
        this.status = STATUS_PICKED_UP;
    }
}
