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
 * Communicates with the 'childrequests' table and its two queues:
 * 'addchildrequestsqueue' and 'removechildrequestsqueue'. The request details live in
 * childrequests; the queue tables hold (FirstName, LastName, AddedAt) and give the order
 * (oldest first).
 */
public class DBInterfaceChildRequests {

    private static String queueTable(String requestType) {
        return ChildRequest.REMOVE.equals(ChildRequest.normalizeRequestType(requestType))
                ? "removechildrequestsqueue" : "addchildrequestsqueue";
    }

    /** Saves the request and adds it to the end of its queue. */
    public void storeChildRequest(ChildRequest request) {
        String sql = "INSERT INTO childrequests (FirstName, LastName, DateOfBirth, PrimaryCaretakerFirstName, "
                + "PrimaryCaretakerLastName, MedicationInfo, `Group`, RequestType, RemovalReason) "
                + "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = Database.getConnection()) {
            conn.setAutoCommit(false);
            try {
                try (PreparedStatement ps = conn.prepareStatement(sql)) {
                    ps.setString(1, request.getFirstName());
                    ps.setString(2, request.getLastName());
                    ps.setDate(3, request.getDateOfBirth() == null ? null : Date.valueOf(request.getDateOfBirth()));
                    ps.setString(4, request.getPrimaryCaretakerFirstName());
                    ps.setString(5, request.getPrimaryCaretakerLastName());
                    ps.setString(6, request.getMedicationInfo());
                    ps.setString(7, request.getGroup());
                    ps.setString(8, request.getRequestType());
                    ps.setString(9, request.getRemovalReason());
                    ps.executeUpdate();
                }
                try (PreparedStatement ps = conn.prepareStatement("INSERT INTO "
                        + queueTable(request.getRequestType()) + " (FirstName, LastName, AddedAt) "
                        + "VALUES (?, ?, CURRENT_TIMESTAMP(6))")) {
                    ps.setString(1, request.getFirstName());
                    ps.setString(2, request.getLastName());
                    ps.executeUpdate();
                }
                conn.commit();
            } catch (SQLException e) {
                conn.rollback();
                throw e;
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not store child request", e);
        }
    }

    /**
     * Retrieves and removes the oldest request of the specified type from the queue
     * (and from childrequests). Returns null if there is no request of that type.
     */
    public ChildRequest retrieveChildRequestByType(String requestType) {
        String queue = queueTable(requestType);
        try (Connection conn = Database.getConnection()) {
            conn.setAutoCommit(false);
            try {
                ChildRequest request = null;
                try (PreparedStatement ps = conn.prepareStatement(selectQueued(queue) + " LIMIT 1 FOR UPDATE")) {
                    ps.setString(1, ChildRequest.normalizeRequestType(requestType));
                    try (ResultSet rs = ps.executeQuery()) {
                        if (rs.next()) request = map(rs);
                    }
                }
                if (request != null) {
                    delete(conn, "DELETE FROM " + queue + " WHERE FirstName = ? AND LastName = ?", request);
                    delete(conn, "DELETE FROM childrequests WHERE FirstName = ? AND LastName = ?", request);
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
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(selectQueued(queueTable(requestType)))) {
            ps.setString(1, ChildRequest.normalizeRequestType(requestType));
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) list.add(map(rs));
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not read child request queue", e);
        }
        return list;
    }

    /** Returns the waiting request for this child (of either type), or null. Nothing is removed. */
    public ChildRequest retrieveChildRequest(String firstName, String lastName) {
        String sql = "SELECT * FROM childrequests WHERE FirstName = ? AND LastName = ?";
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, firstName);
            ps.setString(2, lastName);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? map(rs) : null;
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not retrieve child request for " + firstName + " " + lastName, e);
        }
    }

    /** Removes the request for this child from its queue and from childrequests. */
    public void deleteChildRequest(String firstName, String lastName) {
        try (Connection conn = Database.getConnection()) {
            conn.setAutoCommit(false);
            try {
                ChildRequest key = new ChildRequest(firstName, lastName, null, null, null, null, null, null);
                delete(conn, "DELETE FROM addchildrequestsqueue WHERE FirstName = ? AND LastName = ?", key);
                delete(conn, "DELETE FROM removechildrequestsqueue WHERE FirstName = ? AND LastName = ?", key);
                delete(conn, "DELETE FROM childrequests WHERE FirstName = ? AND LastName = ?", key);
                conn.commit();
            } catch (SQLException e) {
                conn.rollback();
                throw e;
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not delete child request for " + firstName + " " + lastName, e);
        }
    }

    // ---- helpers ----

    /** Requests in the given queue, oldest first. Parameter 1 is the request type. */
    private static String selectQueued(String queue) {
        return "SELECT r.* FROM " + queue + " q "
                + "JOIN childrequests r ON r.FirstName = q.FirstName AND r.LastName = q.LastName "
                + "WHERE r.RequestType = ? ORDER BY q.AddedAt";
    }

    private static void delete(Connection conn, String sql, ChildRequest request) throws SQLException {
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, request.getFirstName());
            ps.setString(2, request.getLastName());
            ps.executeUpdate();
        }
    }

    private static ChildRequest map(ResultSet rs) throws SQLException {
        Date dob = rs.getDate("DateOfBirth");
        return new ChildRequest(rs.getString("FirstName"), rs.getString("LastName"),
                rs.getString("PrimaryCaretakerFirstName"), rs.getString("PrimaryCaretakerLastName"),
                dob == null ? null : dob.toLocalDate(), rs.getString("MedicationInfo"), rs.getString("Group"),
                rs.getString("RequestType"), rs.getString("RemovalReason"));
    }
}
