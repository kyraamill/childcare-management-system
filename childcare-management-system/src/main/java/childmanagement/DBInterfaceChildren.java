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
 * Communicates with the 'childrecords' table. Each child's medications are saved and loaded
 * with it through DBInterfaceMedications ('medications' table).
 */
public class DBInterfaceChildren {

    public void storeChild(Child child) {
        // `Group` is a reserved word in MySQL, so it must be quoted with backticks.
        String sql = "INSERT INTO childrecords (FirstName, LastName, DateOfBirth, PrimaryCaretakerFirstName, "
                + "PrimaryCaretakerLastName, `Group`, ArchivedStatus) VALUES (?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = Database.getConnection()) {
            conn.setAutoCommit(false);
            try (PreparedStatement ps = conn.prepareStatement(sql)) {
                ps.setString(1, child.getFirstName());
                ps.setString(2, child.getLastName());
                ps.setDate(3, Date.valueOf(child.getDateOfBirth()));
                ps.setString(4, child.getPrimaryCaretakerFirstName());
                ps.setString(5, child.getPrimaryCaretakerLastName());
                ps.setString(6, child.getGroup());
                ps.setString(7, DBValues.archivedStatus(child.getArchivedStatus()));
                ps.executeUpdate();

                for (Medication m : child.getMedications()) {
                    m.setChildFirstName(child.getFirstName());
                    m.setChildLastName(child.getLastName());
                }
                DBInterfaceMedications.storeMedications(conn, child.getMedications());
                conn.commit();
            } catch (SQLException e) {
                conn.rollback();
                throw e;
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not store child " + child.getFirstName() + " " + child.getLastName(), e);
        }
    }

    /**
     * Rewrites the stored `Group` of every child whose age has moved them into a new group.
     * The app always works the group out from the date of birth; this just keeps the column in step.
     * @return the number of children whose group changed
     */
    public int refreshGroups() {
        String select = "SELECT FirstName, LastName, DateOfBirth, `Group` FROM childrecords";
        String update = "UPDATE childrecords SET `Group` = ? WHERE FirstName = ? AND LastName = ?";
        int changed = 0;
        try (Connection conn = Database.getConnection();
             PreparedStatement sel = conn.prepareStatement(select);
             PreparedStatement upd = conn.prepareStatement(update);
             ResultSet rs = sel.executeQuery()) {
            while (rs.next()) {
                Date dob = rs.getDate("DateOfBirth");
                String group = AgeGroups.groupFor(dob == null ? null : dob.toLocalDate());
                if (group == null || group.equals(rs.getString("Group"))) continue;
                upd.setString(1, group);
                upd.setString(2, rs.getString("FirstName"));
                upd.setString(3, rs.getString("LastName"));
                changed += upd.executeUpdate();
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not refresh child groups", e);
        }
        return changed;
    }

    public Child retrieveChild(String firstName, String lastName) {
        String sql = "SELECT * FROM childrecords WHERE FirstName = ? AND LastName = ?";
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
        return query("SELECT * FROM childrecords ORDER BY LastName, FirstName");
    }

    public Collection<Child> retrieveActiveChildren() {
        return query("SELECT * FROM childrecords WHERE ArchivedStatus = '" + DBValues.ACTIVE + "' "
                + "ORDER BY LastName, FirstName");
    }

    public Collection<Child> retrieveChildrenByPrimaryCaretaker(String firstName, String lastName) {
        return query("SELECT * FROM childrecords WHERE PrimaryCaretakerFirstName = ? "
                + "AND PrimaryCaretakerLastName = ? ORDER BY LastName, FirstName", firstName, lastName);
    }

    public void archiveChild(String firstName, String lastName) {
        String sql = "UPDATE childrecords SET ArchivedStatus = ? WHERE FirstName = ? AND LastName = ?";
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, DBValues.ARCHIVED);
            ps.setString(2, firstName);
            ps.setString(3, lastName);
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new DatabaseException("Could not archive child " + firstName + " " + lastName, e);
        }
    }

    // ---- helpers ----

    private Collection<Child> query(String sql, String... params) {
        List<Child> children = new ArrayList<>();
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            for (int i = 0; i < params.length; i++) ps.setString(i + 1, params[i]);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) children.add(mapChild(conn, rs));
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not retrieve children", e);
        }
        return children;
    }

    /** Builds a Child (including its medications) from the current row of a childrecords result set. */
    static Child mapChild(Connection conn, ResultSet rs) throws SQLException {
        String first = rs.getString("FirstName");
        String last = rs.getString("LastName");
        Child child = new Child(first, last,
                rs.getString("PrimaryCaretakerFirstName"),
                rs.getString("PrimaryCaretakerLastName"),
                rs.getDate("DateOfBirth").toLocalDate(),
                DBInterfaceMedications.retrieveMedicationsByChild(conn, first, last),
                rs.getString("Group"));
        child.setArchivedStatus(DBValues.isArchived(rs.getString("ArchivedStatus")));
        return child;
    }
}
