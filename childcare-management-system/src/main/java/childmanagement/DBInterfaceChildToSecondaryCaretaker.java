package childmanagement;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

/** Communicates with the 'childtosecondarycaretaker' table. */
public class DBInterfaceChildToSecondaryCaretaker {

    public void storeCaretakerAssignment(ChildToSecondaryCaretaker assignment) {
        String sql = "INSERT INTO childtosecondarycaretaker (ChildFirstName, ChildLastName, "
                + "SecondaryCaretakerFirstName, SecondaryCaretakerLastName) VALUES (?, ?, ?, ?)";
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, assignment.getChildFirstName());
            ps.setString(2, assignment.getChildLastName());
            ps.setString(3, assignment.getSecondaryCaretakerFirstName());
            ps.setString(4, assignment.getSecondaryCaretakerLastName());
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new DatabaseException("Could not store caretaker assignment", e);
        }
    }

    public Collection<SecondaryCaretaker> retrieveCaretakersByChild(String childFirstName, String childLastName) {
        List<SecondaryCaretaker> list = new ArrayList<>();
        String sql = "SELECT s.* FROM secondarycaretakerrecord s "
                + "JOIN childtosecondarycaretaker a ON a.SecondaryCaretakerFirstName = s.FirstName "
                + "AND a.SecondaryCaretakerLastName = s.LastName "
                + "WHERE a.ChildFirstName = ? AND a.ChildLastName = ? ORDER BY s.LastName, s.FirstName";
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, childFirstName);
            ps.setString(2, childLastName);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) list.add(DBInterfaceSecondaryCaretakers.map(rs));
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not retrieve caretakers for " + childFirstName + " " + childLastName, e);
        }
        return list;
    }

    public Collection<Child> retrieveChildrenBySecondaryCaretaker(String caretakerFirstName,
                                                                   String caretakerLastName) {
        List<Child> list = new ArrayList<>();
        String sql = "SELECT c.* FROM childrecords c "
                + "JOIN childtosecondarycaretaker a ON a.ChildFirstName = c.FirstName "
                + "AND a.ChildLastName = c.LastName "
                + "WHERE a.SecondaryCaretakerFirstName = ? AND a.SecondaryCaretakerLastName = ? "
                + "ORDER BY c.LastName, c.FirstName";
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, caretakerFirstName);
            ps.setString(2, caretakerLastName);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) list.add(DBInterfaceChildren.mapChild(conn, rs));
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not retrieve children for " + caretakerFirstName + " "
                    + caretakerLastName, e);
        }
        return list;
    }

    public void deleteCaretakerAssignment(String childFirstName, String childLastName,
                                          String caretakerFirstName, String caretakerLastName) {
        execute("DELETE FROM childtosecondarycaretaker WHERE ChildFirstName = ? AND ChildLastName = ? "
                + "AND SecondaryCaretakerFirstName = ? AND SecondaryCaretakerLastName = ?",
                childFirstName, childLastName, caretakerFirstName, caretakerLastName);
    }

    public void deleteAllAssignmentsForChild(String childFirstName, String childLastName) {
        execute("DELETE FROM childtosecondarycaretaker WHERE ChildFirstName = ? AND ChildLastName = ?",
                childFirstName, childLastName);
    }

    public void deleteAllAssignmentsForCaretaker(String caretakerFirstName, String caretakerLastName) {
        execute("DELETE FROM childtosecondarycaretaker WHERE SecondaryCaretakerFirstName = ? "
                + "AND SecondaryCaretakerLastName = ?", caretakerFirstName, caretakerLastName);
    }

    private void execute(String sql, String... params) {
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            for (int i = 0; i < params.length; i++) ps.setString(i + 1, params[i]);
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new DatabaseException("Could not delete caretaker assignment", e);
        }
    }
}
