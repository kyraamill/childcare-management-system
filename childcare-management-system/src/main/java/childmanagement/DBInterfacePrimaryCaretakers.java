package childmanagement;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

/** Communicates with the 'primarycaretakerrecords' table. */
public class DBInterfacePrimaryCaretakers {

    public void storePrimaryCaretaker(PrimaryCaretaker caretaker) {
        String sql = "INSERT INTO primarycaretakerrecords (first_name, last_name, email, phone, address_line1, "
                + "address_line2, city, state, zipcode, username, archived_status) "
                + "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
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
            ps.setString(10, caretaker.getUsername());
            ps.setBoolean(11, caretaker.getArchivedStatus());
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new DatabaseException("Could not store primary caretaker "
                    + caretaker.getFirstName() + " " + caretaker.getLastName(), e);
        }
    }

    public PrimaryCaretaker retrievePrimaryCaretaker(String firstName, String lastName) {
        return retrieveOne("SELECT * FROM primarycaretakerrecords WHERE first_name = ? AND last_name = ?",
                firstName, lastName);
    }

    public PrimaryCaretaker retrievePrimaryCaretakerByUsername(String username) {
        return retrieveOne("SELECT * FROM primarycaretakerrecords WHERE username = ?", username, null);
    }

    public Collection<PrimaryCaretaker> retrieveAllPrimaryCaretakers() {
        return retrieveMany("SELECT * FROM primarycaretakerrecords ORDER BY last_name, first_name");
    }

    public Collection<PrimaryCaretaker> retrieveActivePrimaryCaretakers() {
        return retrieveMany("SELECT * FROM primarycaretakerrecords WHERE archived_status = FALSE "
                + "ORDER BY last_name, first_name");
    }

    /** Updates every field of the record identified by the caretaker's first and last name. */
    public void updatePrimaryCaretaker(PrimaryCaretaker caretaker) {
        String sql = "UPDATE primarycaretakerrecords SET email = ?, phone = ?, address_line1 = ?, "
                + "address_line2 = ?, city = ?, state = ?, zipcode = ?, username = ?, archived_status = ? "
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
            ps.setString(8, caretaker.getUsername());
            ps.setBoolean(9, caretaker.getArchivedStatus());
            ps.setString(10, caretaker.getFirstName());
            ps.setString(11, caretaker.getLastName());
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new DatabaseException("Could not update primary caretaker "
                    + caretaker.getFirstName() + " " + caretaker.getLastName(), e);
        }
    }

    private PrimaryCaretaker retrieveOne(String sql, String p1, String p2) {
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, p1);
            if (p2 != null) ps.setString(2, p2);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? map(rs) : null;
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not retrieve primary caretaker", e);
        }
    }

    private Collection<PrimaryCaretaker> retrieveMany(String sql) {
        List<PrimaryCaretaker> list = new ArrayList<>();
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql);
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) list.add(map(rs));
        } catch (SQLException e) {
            throw new DatabaseException("Could not retrieve primary caretakers", e);
        }
        return list;
    }

    private static PrimaryCaretaker map(ResultSet rs) throws SQLException {
        PrimaryCaretaker pc = new PrimaryCaretaker(rs.getString("first_name"), rs.getString("last_name"),
                rs.getString("email"), rs.getString("phone"), rs.getString("address_line1"),
                rs.getString("address_line2"), rs.getString("city"), rs.getString("state"),
                rs.getString("zipcode"), rs.getString("username"));
        pc.setArchivedStatus(rs.getBoolean("archived_status"));
        return pc;
    }
}
