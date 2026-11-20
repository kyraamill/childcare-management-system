package childmanagement;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

/** Communicates with the 'staffrecords' table. */
public class DBInterfaceStaff {

    public void storeStaff(Staff staff) {
        String sql = "INSERT INTO staffrecords (FirstName, LastName, Email, PhoneNumber, Username, ArchivedStatus) "
                + "VALUES (?, ?, ?, ?, ?, ?)";
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, staff.getFirstName());
            ps.setString(2, staff.getLastName());
            ps.setString(3, staff.getEmail());
            ps.setString(4, staff.getPhone());
            ps.setString(5, staff.getUsername());
            ps.setString(6, DBValues.archivedStatus(staff.getArchivedStatus()));
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new DatabaseException("Could not store staff member " + staff.getUsername(), e);
        }
    }

    public Staff retrieveStaff(String username) {
        String sql = "SELECT * FROM staffrecords WHERE Username = ?";
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, username);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? map(rs) : null;
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not retrieve staff member " + username, e);
        }
    }

    public Collection<Staff> retrieveAllStaff() {
        return retrieveMany("SELECT * FROM staffrecords ORDER BY LastName, FirstName");
    }

    public Collection<Staff> retrieveActiveStaff() {
        return retrieveMany("SELECT * FROM staffrecords WHERE ArchivedStatus = '" + DBValues.ACTIVE + "' "
                + "ORDER BY LastName, FirstName");
    }

    /** Updates the record identified by the staff member's username. */
    public void updateStaff(Staff staff) {
        String sql = "UPDATE staffrecords SET FirstName = ?, LastName = ?, Email = ?, PhoneNumber = ?, "
                + "ArchivedStatus = ? WHERE Username = ?";
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, staff.getFirstName());
            ps.setString(2, staff.getLastName());
            ps.setString(3, staff.getEmail());
            ps.setString(4, staff.getPhone());
            ps.setString(5, DBValues.archivedStatus(staff.getArchivedStatus()));
            ps.setString(6, staff.getUsername());
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new DatabaseException("Could not update staff member " + staff.getUsername(), e);
        }
    }

    private Collection<Staff> retrieveMany(String sql) {
        List<Staff> list = new ArrayList<>();
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) list.add(map(rs));
        } catch (SQLException e) {
            throw new DatabaseException("Could not retrieve staff", e);
        }
        return list;
    }

    private static Staff map(ResultSet rs) throws SQLException {
        Staff s = new Staff(rs.getString("FirstName"), rs.getString("LastName"), rs.getString("Email"),
                rs.getString("PhoneNumber"), rs.getString("Username"));
        s.setArchivedStatus(DBValues.isArchived(rs.getString("ArchivedStatus")));
        return s;
    }
}
