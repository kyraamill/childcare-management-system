package childmanagement;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.List;

/**
 * Communicates with the 'medications' table. A child can have several medications;
 * each one is identified by (ChildFirstName, ChildLastName, Name).
 *
 * The methods that take a Connection let DBInterfaceChildren save or load medications
 * in the same transaction as the child record.
 */
public class DBInterfaceMedications {

    public void storeMedication(Medication medication) {
        try (Connection conn = Database.getConnection()) {
            storeMedications(conn, List.of(medication));
        } catch (SQLException e) {
            throw new DatabaseException("Could not store medication " + medication.getName(), e);
        }
    }

    public List<Medication> retrieveMedicationsByChild(String childFirstName, String childLastName) {
        try (Connection conn = Database.getConnection()) {
            return retrieveMedicationsByChild(conn, childFirstName, childLastName);
        } catch (SQLException e) {
            throw new DatabaseException("Could not retrieve medications for " + childFirstName + " " + childLastName, e);
        }
    }

    /** Updates the directions, dosage and notes of the medication with the same child and name. */
    public void updateMedication(Medication medication) {
        String sql = "UPDATE medications SET Directions = ?, Dosage = ?, Notes = ? "
                + "WHERE ChildFirstName = ? AND ChildLastName = ? AND Name = ?";
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, nonNull(medication.getDirections()));
            ps.setString(2, nonNull(medication.getDosage()));
            ps.setString(3, medication.getNotes());
            ps.setString(4, medication.getChildFirstName());
            ps.setString(5, medication.getChildLastName());
            ps.setString(6, medication.getName());
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new DatabaseException("Could not update medication " + medication.getName(), e);
        }
    }

    public void deleteMedication(String childFirstName, String childLastName, String name) {
        String sql = "DELETE FROM medications WHERE ChildFirstName = ? AND ChildLastName = ? AND Name = ?";
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, childFirstName);
            ps.setString(2, childLastName);
            ps.setString(3, name);
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new DatabaseException("Could not delete medication " + name, e);
        }
    }

    // ---- used by DBInterfaceChildren inside its own connection/transaction ----

    static void storeMedications(Connection conn, List<Medication> medications) throws SQLException {
        if (medications.isEmpty()) return;
        String sql = "INSERT INTO medications (ChildFirstName, ChildLastName, Name, Directions, Dosage, Notes) "
                + "VALUES (?, ?, ?, ?, ?, ?)";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            for (Medication m : medications) {
                ps.setString(1, m.getChildFirstName());
                ps.setString(2, m.getChildLastName());
                ps.setString(3, m.getName());
                ps.setString(4, nonNull(m.getDirections()));
                ps.setString(5, nonNull(m.getDosage()));
                ps.setString(6, m.getNotes());
                ps.addBatch();
            }
            ps.executeBatch();
        }
    }

    static List<Medication> retrieveMedicationsByChild(Connection conn, String first, String last) throws SQLException {
        List<Medication> meds = new ArrayList<>();
        String sql = "SELECT * FROM medications WHERE ChildFirstName = ? AND ChildLastName = ? ORDER BY Name";
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, first);
            ps.setString(2, last);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    meds.add(new Medication(rs.getString("ChildFirstName"), rs.getString("ChildLastName"),
                            rs.getString("Name"), rs.getString("Directions"), rs.getString("Dosage"),
                            rs.getString("Notes")));
                }
            }
        }
        return meds;
    }

    /** Directions and Dosage are NOT NULL in the schema. */
    private static String nonNull(String s) {
        return s == null ? "" : s;
    }
}
