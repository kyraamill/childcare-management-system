package childmanagement;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

/** Communicates with the 'primarycaretakerrecord' table. */
public class DBInterfacePrimaryCaretakers {

    public void storePrimaryCaretaker(PrimaryCaretaker caretaker) {
        String sql = "INSERT INTO primarycaretakerrecord (FirstName, LastName, Email, PhoneNumber, AddressLine1, "
                + "AddressLine2, City, State, ZipCode, Username, ArchivedStatus) "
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
            ps.setString(11, DBValues.archivedStatus(caretaker.getArchivedStatus()));
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new DatabaseException("Could not store primary caretaker "
                    + caretaker.getFirstName() + " " + caretaker.getLastName(), e);
        }
    }

    public PrimaryCaretaker retrievePrimaryCaretaker(String firstName, String lastName) {
        return retrieveOne("SELECT * FROM primarycaretakerrecord WHERE FirstName = ? AND LastName = ?",
                firstName, lastName);
    }

    public PrimaryCaretaker retrievePrimaryCaretakerByUsername(String username) {
        return retrieveOne("SELECT * FROM primarycaretakerrecord WHERE Username = ?", username);
    }

    public Collection<PrimaryCaretaker> retrieveAllPrimaryCaretakers() {
        return retrieveMany("SELECT * FROM primarycaretakerrecord ORDER BY LastName, FirstName");
    }

    public Collection<PrimaryCaretaker> retrieveActivePrimaryCaretakers() {
        return retrieveMany("SELECT * FROM primarycaretakerrecord WHERE ArchivedStatus = '" + DBValues.ACTIVE + "' "
                + "ORDER BY LastName, FirstName");
    }

    /** Updates every field of the record identified by the caretaker's first and last name. */
    public void updatePrimaryCaretaker(PrimaryCaretaker caretaker) {
        String sql = "UPDATE primarycaretakerrecord SET Email = ?, PhoneNumber = ?, AddressLine1 = ?, "
                + "AddressLine2 = ?, City = ?, State = ?, ZipCode = ?, Username = ?, ArchivedStatus = ? "
                + "WHERE FirstName = ? AND LastName = ?";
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
            ps.setString(9, DBValues.archivedStatus(caretaker.getArchivedStatus()));
            ps.setString(10, caretaker.getFirstName());
            ps.setString(11, caretaker.getLastName());
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new DatabaseException("Could not update primary caretaker "
                    + caretaker.getFirstName() + " " + caretaker.getLastName(), e);
        }
    }

    private PrimaryCaretaker retrieveOne(String sql, String... params) {
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            for (int i = 0; i < params.length; i++) ps.setString(i + 1, params[i]);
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
        PrimaryCaretaker pc = new PrimaryCaretaker(rs.getString("FirstName"), rs.getString("LastName"),
                rs.getString("Email"), rs.getString("PhoneNumber"), rs.getString("AddressLine1"),
                rs.getString("AddressLine2"), rs.getString("City"), rs.getString("State"),
                rs.getString("ZipCode"), rs.getString("Username"));
        pc.setArchivedStatus(DBValues.isArchived(rs.getString("ArchivedStatus")));
        return pc;
    }
}
