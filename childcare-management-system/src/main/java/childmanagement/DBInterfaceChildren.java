package childmanagement;

import java.sql.Connection;
import java.sql.Date;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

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
     * Held while choosing a color group and saving it, so two changes at once can't both take the
     * last place in a group.
     */
    static final Object GROUP_LOCK = new Object();

    /** The result of refreshGroups: how many children moved, and who couldn't be placed. */
    public record GroupRefresh(int moved, List<String> unplaced) { }

    /** How many active children are in each color group now. */
    public Map<String, Integer> countActiveChildrenByGroup() {
        String sql = "SELECT `Group`, COUNT(*) AS N FROM childrecords WHERE ArchivedStatus = ? "
                + "AND `Group` IS NOT NULL GROUP BY `Group`";
        Map<String, Integer> counts = new HashMap<>();
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, DBValues.ACTIVE);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) counts.put(rs.getString("Group"), rs.getInt("N"));
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not count children per group", e);
        }
        return counts;
    }

    /**
     * Moves every active child who isn't in a color group of their current age band (because they
     * had a birthday, or have an old group name) into the first color group of that band with room.
     * Children already in a right group stay where they are. A child is left unchanged, and listed
     * in unplaced, if every group of their band is full.
     * Call while holding GROUP_LOCK.
     */
    public GroupRefresh refreshGroups() {
        String select = "SELECT FirstName, LastName, DateOfBirth, `Group` FROM childrecords "
                + "WHERE ArchivedStatus = ? ORDER BY DateOfBirth, LastName, FirstName";
        String update = "UPDATE childrecords SET `Group` = ? WHERE FirstName = ? AND LastName = ?";
        Map<String, Integer> counts = new HashMap<>();
        List<String[]> toPlace = new ArrayList<>(); // {first, last, band}
        int moved = 0;
        List<String> unplaced = new ArrayList<>();
        try (Connection conn = Database.getConnection()) {
            try (PreparedStatement sel = conn.prepareStatement(select)) {
                sel.setString(1, DBValues.ACTIVE);
                try (ResultSet rs = sel.executeQuery()) {
                    while (rs.next()) {
                        Date dob = rs.getDate("DateOfBirth");
                        String band = AgeGroups.bandFor(dob == null ? null : dob.toLocalDate());
                        String group = rs.getString("Group");
                        if (band == null) continue;
                        if (AgeGroups.isGroupIn(group, band)) counts.merge(group, 1, Integer::sum);
                        else toPlace.add(new String[] { rs.getString("FirstName"), rs.getString("LastName"), band });
                    }
                }
            }
            try (PreparedStatement upd = conn.prepareStatement(update)) {
                for (String[] child : toPlace) {
                    String group = AgeGroups.firstWithRoom(child[2], counts);
                    if (group == null) {
                        unplaced.add(child[0] + " " + child[1] + " (all " + child[2] + " groups are full)");
                        continue;
                    }
                    upd.setString(1, group);
                    upd.setString(2, child[0]);
                    upd.setString(3, child[1]);
                    upd.executeUpdate();
                    counts.merge(group, 1, Integer::sum);
                    moved++;
                }
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not refresh child groups", e);
        }
        return new GroupRefresh(moved, unplaced);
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
