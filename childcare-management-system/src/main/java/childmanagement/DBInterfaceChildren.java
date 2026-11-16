package childmanagement;

import java.sql.Connection;
import java.sql.Date;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

/**
 * Communicates with the 'childrecords' table (and 'medicationrecords', which holds each
 * child's Medication list).
 */
public class DBInterfaceChildren {

    public void storeChild(Child child) {
        String sql = "INSERT INTO childrecords (first_name, last_name, primary_caretaker_first_name, "
                + "primary_caretaker_last_name, date_of_birth, group_name, archived_status) "
                + "VALUES (?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = Database.getConnection()) {
            conn.setAutoCommit(false);
            try (PreparedStatement ps = conn.prepareStatement(sql)) {
                ps.setString(1, child.getFirstName());
                ps.setString(2, child.getLastName());
                ps.setString(3, child.getPrimaryCaretakerFirstName());
                ps.setString(4, child.getPrimaryCaretakerLastName());
                ps.setDate(5, Date.valueOf(child.getDateOfBirth()));
                ps.setString(6, child.getGroup());
                ps.setBoolean(7, child.getArchivedStatus());
                ps.executeUpdate();
                storeMedications(conn, child);
                conn.commit();
            } catch (SQLException e) {
                conn.rollback();
                throw e;
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not store child " + child.getFirstName() + " " + child.getLastName(), e);
        }
    }

    public Child retrieveChild(String firstName, String lastName) {
        String sql = "SELECT * FROM childrecords WHERE first_name = ? AND last_name = ?";
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, firstName);
            ps.setString(2, lastName);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? mapChild(conn, rs) : null;
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not retrieve child " + firstName + " " + lastName, e);
        }
    }

    public Collection<Child> retrieveAllChildren() {
        return query("SELECT * FROM childrecords ORDER BY last_name, first_name", null, null);
    }

    public Collection<Child> retrieveActiveChildren() {
        return query("SELECT * FROM childrecords WHERE archived_status = FALSE ORDER BY last_name, first_name",
                null, null);
    }

    public Collection<Child> retrieveChildrenByPrimaryCaretaker(String firstName, String lastName) {
        return query("SELECT * FROM childrecords WHERE primary_caretaker_first_name = ? "
                + "AND primary_caretaker_last_name = ? ORDER BY last_name, first_name", firstName, lastName);
    }

    public void archiveChild(String firstName, String lastName) {
        String sql = "UPDATE childrecords SET archived_status = TRUE WHERE first_name = ? AND last_name = ?";
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, firstName);
            ps.setString(2, lastName);
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new DatabaseException("Could not archive child " + firstName + " " + lastName, e);
        }
    }

    // ---- helpers ----

    private Collection<Child> query(String sql, String param1, String param2) {
        List<Child> children = new ArrayList<>();
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            if (param1 != null) ps.setString(1, param1);
            if (param2 != null) ps.setString(2, param2);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) children.add(mapChild(conn, rs));
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not retrieve children", e);
        }
        return children;
    }

    private static void storeMedications(Connection conn, Child child) throws SQLException {
        String sql = "INSERT INTO medicationrecords (child_first_name, child_last_name, name, directions, "
                + "dosage, notes) VALUES (?, ?, ?, ?, ?, ?)";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            for (Medication m : child.getMedications()) {
                ps.setString(1, child.getFirstName());
                ps.setString(2, child.getLastName());
                ps.setString(3, m.getName());
                ps.setString(4, m.getDirections());
                ps.setString(5, m.getDosage());
                ps.setString(6, m.getNotes());
                ps.addBatch();
            }
            ps.executeBatch();
        }
    }

    /** Builds a Child (including its medications) from the current row of a childrecords result set. */
    static Child mapChild(Connection conn, ResultSet rs) throws SQLException {
        String first = rs.getString("first_name");
        String last = rs.getString("last_name");
        Child child = new Child(first, last,
                rs.getString("primary_caretaker_first_name"),
                rs.getString("primary_caretaker_last_name"),
                rs.getDate("date_of_birth").toLocalDate(),
                loadMedications(conn, first, last),
                rs.getString("group_name"));
        child.setArchivedStatus(rs.getBoolean("archived_status"));
        return child;
    }

    private static List<Medication> loadMedications(Connection conn, String first, String last) throws SQLException {
        List<Medication> meds = new ArrayList<>();
        String sql = "SELECT name, directions, dosage, notes FROM medicationrecords "
                + "WHERE child_first_name = ? AND child_last_name = ? ORDER BY id";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, first);
            ps.setString(2, last);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    meds.add(new Medication(first, last, rs.getString("name"), rs.getString("directions"),
                            rs.getString("dosage"), rs.getString("notes")));
                }
            }
        }
        return meds;
    }
}
