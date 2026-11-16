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
        String sql = "INSERT INTO childtosecondarycaretaker (child_first_name, child_last_name, "
                + "caretaker_first_name, caretaker_last_name) VALUES (?, ?, ?, ?)";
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
        String sql = "SELECT s.* FROM secondarycaretakerrecords s "
                + "JOIN childtosecondarycaretaker a ON a.caretaker_first_name = s.first_name "
                + "AND a.caretaker_last_name = s.last_name "
                + "WHERE a.child_first_name = ? AND a.child_last_name = ? ORDER BY s.last_name, s.first_name";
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
                + "JOIN childtosecondarycaretaker a ON a.child_first_name = c.first_name "
                + "AND a.child_last_name = c.last_name "
                + "WHERE a.caretaker_first_name = ? AND a.caretaker_last_name = ? ORDER BY c.last_name, c.first_name";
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
        execute("DELETE FROM childtosecondarycaretaker WHERE child_first_name = ? AND child_last_name = ? "
                + "AND caretaker_first_name = ? AND caretaker_last_name = ?",
                childFirstName, childLastName, caretakerFirstName, caretakerLastName);
    }

    public void deleteAllAssignmentsForChild(String childFirstName, String childLastName) {
        execute("DELETE FROM childtosecondarycaretaker WHERE child_first_name = ? AND child_last_name = ?",
                childFirstName, childLastName);
    }

    public void deleteAllAssignmentsForCaretaker(String caretakerFirstName, String caretakerLastName) {
        execute("DELETE FROM childtosecondarycaretaker WHERE caretaker_first_name = ? AND caretaker_last_name = ?",
                caretakerFirstName, caretakerLastName);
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
