package childmanagement;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

/** Communicates with the 'secondarycaretakerrecord' table. */
public class DBInterfaceSecondaryCaretakers {

    public void storeSecondaryCaretaker(SecondaryCaretaker caretaker) {
        String sql = "INSERT INTO secondarycaretakerrecord (FirstName, LastName, Email, PhoneNumber, AddressLine1, "
                + "AddressLine2, City, State, ZipCode, ArchivedStatus) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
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
            ps.setString(10, DBValues.archivedStatus(caretaker.getArchivedStatus()));
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new DatabaseException("Could not store secondary caretaker "
                    + caretaker.getFirstName() + " " + caretaker.getLastName(), e);
        }
    }

    public SecondaryCaretaker retrieveSecondaryCaretaker(String firstName, String lastName) {
        String sql = "SELECT * FROM secondarycaretakerrecord WHERE FirstName = ? AND LastName = ?";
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
        return retrieveMany("SELECT * FROM secondarycaretakerrecord ORDER BY LastName, FirstName");
    }

    public Collection<SecondaryCaretaker> retrieveActiveSecondaryCaretakers() {
        return retrieveMany("SELECT * FROM secondarycaretakerrecord WHERE ArchivedStatus = '" + DBValues.ACTIVE
                + "' ORDER BY LastName, FirstName");
    }

    public Collection<SecondaryCaretaker> retrieveSecondaryCaretakersByChild(String childFirstName,
                                                                              String childLastName) {
        return retrieveMany("SELECT s.* FROM secondarycaretakerrecord s "
                + "JOIN childtosecondarycaretaker a ON a.SecondaryCaretakerFirstName = s.FirstName "
                + "AND a.SecondaryCaretakerLastName = s.LastName "
                + "WHERE a.ChildFirstName = ? AND a.ChildLastName = ? "
                + "ORDER BY s.LastName, s.FirstName", childFirstName, childLastName);
    }

    /** Updates every field of the record identified by the caretaker's first and last name. */
    public void updateSecondaryCaretaker(SecondaryCaretaker caretaker) {
        String sql = "UPDATE secondarycaretakerrecord SET Email = ?, PhoneNumber = ?, AddressLine1 = ?, "
                + "AddressLine2 = ?, City = ?, State = ?, ZipCode = ?, ArchivedStatus = ? "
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
            ps.setString(8, DBValues.archivedStatus(caretaker.getArchivedStatus()));
            ps.setString(9, caretaker.getFirstName());
            ps.setString(10, caretaker.getLastName());
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new DatabaseException("Could not update secondary caretaker "
                    + caretaker.getFirstName() + " " + caretaker.getLastName(), e);
        }
    }

    private Collection<SecondaryCaretaker> retrieveMany(String sql, String... params) {
        List<SecondaryCaretaker> list = new ArrayList<>();
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            for (int i = 0; i < params.length; i++) ps.setString(i + 1, params[i]);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) list.add(map(rs));
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not retrieve secondary caretakers", e);
        }
        return list;
    }

    static SecondaryCaretaker map(ResultSet rs) throws SQLException {
        SecondaryCaretaker sc = new SecondaryCaretaker(rs.getString("FirstName"), rs.getString("LastName"),
                rs.getString("Email"), rs.getString("PhoneNumber"), rs.getString("AddressLine1"),
                rs.getString("AddressLine2"), rs.getString("City"), rs.getString("State"),
                rs.getString("ZipCode"));
        sc.setArchivedStatus(DBValues.isArchived(rs.getString("ArchivedStatus")));
        return sc;
    }
}
