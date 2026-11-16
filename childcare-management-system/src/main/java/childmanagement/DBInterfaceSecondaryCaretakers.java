package childmanagement;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

/** Communicates with the 'secondarycaretakerrecords' table. */
public class DBInterfaceSecondaryCaretakers {

    public void storeSecondaryCaretaker(SecondaryCaretaker caretaker) {
        String sql = "INSERT INTO secondarycaretakerrecords (first_name, last_name, email, phone, address_line1, "
                + "address_line2, city, state, zipcode, archived_status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, caretaker.getFirstName());
            ps.setString(2, caretaker.getLastName());
            ps.setString(3, caretaker.getEmail());
            ps.setString(4, caretaker.getPhone());
            ps.setString(5, caretaker.getAddressLine1());
            ps.setString(6, caretaker.getAddressLine2());
            ps.setString(7, caretaker.getCity());
            ps.setString(8, caretaker.getState());
            ps.setString(9, caretaker.getZipcode());
            ps.setBoolean(10, caretaker.getArchivedStatus());
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new DatabaseException("Could not store secondary caretaker "
                    + caretaker.getFirstName() + " " + caretaker.getLastName(), e);
        }
    }

    public SecondaryCaretaker retrieveSecondaryCaretaker(String firstName, String lastName) {
        String sql = "SELECT * FROM secondarycaretakerrecords WHERE first_name = ? AND last_name = ?";
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, firstName);
            ps.setString(2, lastName);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? map(rs) : null;
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not retrieve secondary caretaker " + firstName + " " + lastName, e);
        }
    }

    public Collection<SecondaryCaretaker> retrieveAllSecondaryCaretakers() {
        return retrieveMany("SELECT * FROM secondarycaretakerrecords ORDER BY last_name, first_name", null, null);
    }

    public Collection<SecondaryCaretaker> retrieveActiveSecondaryCaretakers() {
        return retrieveMany("SELECT * FROM secondarycaretakerrecords WHERE archived_status = FALSE "
                + "ORDER BY last_name, first_name", null, null);
    }

    public Collection<SecondaryCaretaker> retrieveSecondaryCaretakersByChild(String childFirstName,
                                                                              String childLastName) {
        return retrieveMany("SELECT s.* FROM secondarycaretakerrecords s "
                + "JOIN childtosecondarycaretaker a ON a.caretaker_first_name = s.first_name "
                + "AND a.caretaker_last_name = s.last_name "
                + "WHERE a.child_first_name = ? AND a.child_last_name = ? "
                + "ORDER BY s.last_name, s.first_name", childFirstName, childLastName);
    }

    /** Updates every field of the record identified by the caretaker's first and last name. */
    public void updateSecondaryCaretaker(SecondaryCaretaker caretaker) {
        String sql = "UPDATE secondarycaretakerrecords SET email = ?, phone = ?, address_line1 = ?, "
                + "address_line2 = ?, city = ?, state = ?, zipcode = ?, archived_status = ? "
                + "WHERE first_name = ? AND last_name = ?";
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, caretaker.getEmail());
            ps.setString(2, caretaker.getPhone());
            ps.setString(3, caretaker.getAddressLine1());
            ps.setString(4, caretaker.getAddressLine2());
            ps.setString(5, caretaker.getCity());
            ps.setString(6, caretaker.getState());
            ps.setString(7, caretaker.getZipcode());
            ps.setBoolean(8, caretaker.getArchivedStatus());
            ps.setString(9, caretaker.getFirstName());
            ps.setString(10, caretaker.getLastName());
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new DatabaseException("Could not update secondary caretaker "
                    + caretaker.getFirstName() + " " + caretaker.getLastName(), e);
        }
    }

    private Collection<SecondaryCaretaker> retrieveMany(String sql, String p1, String p2) {
        List<SecondaryCaretaker> list = new ArrayList<>();
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            if (p1 != null) ps.setString(1, p1);
            if (p2 != null) ps.setString(2, p2);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) list.add(map(rs));
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not retrieve secondary caretakers", e);
        }
        return list;
    }

    static SecondaryCaretaker map(ResultSet rs) throws SQLException {
        SecondaryCaretaker sc = new SecondaryCaretaker(rs.getString("first_name"), rs.getString("last_name"),
                rs.getString("email"), rs.getString("phone"), rs.getString("address_line1"),
                rs.getString("address_line2"), rs.getString("city"), rs.getString("state"),
                rs.getString("zipcode"));
        sc.setArchivedStatus(rs.getBoolean("archived_status"));
        return sc;
    }
}
