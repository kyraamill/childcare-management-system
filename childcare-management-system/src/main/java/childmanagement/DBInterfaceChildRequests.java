package childmanagement;

import java.sql.Connection;
import java.sql.Date;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

/** Communicates with the 'childrequests' table, which works as a queue (oldest request first). */
public class DBInterfaceChildRequests {

    public void storeChildRequest(ChildRequest request) {
        String sql = "INSERT INTO childrequests (first_name, last_name, primary_caretaker_first_name, "
                + "primary_caretaker_last_name, date_of_birth, medication_info, request_type, removal_reason) "
                + "VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, request.getFirstName());
            ps.setString(2, request.getLastName());
            ps.setString(3, request.getPrimaryCaretakerFirstName());
            ps.setString(4, request.getPrimaryCaretakerLastName());
            ps.setDate(5, request.getDateOfBirth() == null ? null : Date.valueOf(request.getDateOfBirth()));
            ps.setString(6, request.getMedicationInfo());
            ps.setString(7, request.getRequestType());
            ps.setString(8, request.getRemovalReason());
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new DatabaseException("Could not store child request", e);
        }
    }

    /**
     * Retrieves and removes the oldest request of the specified type from the queue.
     * Returns null if there is no request of that type.
     */
    public ChildRequest retrieveChildRequestByType(String requestType) {
        try (Connection conn = Database.getConnection()) {
            conn.setAutoCommit(false);
            try {
                ChildRequest request = null;
                long id = -1;
                try (PreparedStatement ps = conn.prepareStatement(
                        "SELECT * FROM childrequests WHERE request_type = ? ORDER BY id LIMIT 1")) {
                    ps.setString(1, requestType);
                    try (ResultSet rs = ps.executeQuery()) {
                        if (rs.next()) {
                            id = rs.getLong("id");
                            request = map(rs);
                        }
                    }
                }
                if (request != null) {
                    try (PreparedStatement ps = conn.prepareStatement("DELETE FROM childrequests WHERE id = ?")) {
                        ps.setLong(1, id);
                        ps.executeUpdate();
                    }
                }
                conn.commit();
                return request;
            } catch (SQLException e) {
                conn.rollback();
                throw e;
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not retrieve child request", e);
        }
    }

    /** Returns every waiting request of the given type, oldest first, without removing them. */
    public Collection<ChildRequest> peekChildRequestsByType(String requestType) {
        List<ChildRequest> list = new ArrayList<>();
        String sql = "SELECT * FROM childrequests WHERE request_type = ? ORDER BY id";
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, requestType);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) list.add(map(rs));
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not read child request queue", e);
        }
        return list;
    }

    private static ChildRequest map(ResultSet rs) throws SQLException {
        Date dob = rs.getDate("date_of_birth");
        LocalDate dateOfBirth = dob == null ? null : dob.toLocalDate();
        return new ChildRequest(rs.getString("first_name"), rs.getString("last_name"),
                rs.getString("primary_caretaker_first_name"), rs.getString("primary_caretaker_last_name"),
                dateOfBirth, rs.getString("medication_info"), rs.getString("request_type"),
                rs.getString("removal_reason"));
    }
}
