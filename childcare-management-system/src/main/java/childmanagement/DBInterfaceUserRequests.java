package childmanagement;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.util.ArrayList;
import java.util.Collection;
import java.util.List;

/**
 * Communicates with the 'userrequests' table and its two queues:
 * 'adduserrequestsqueue' and 'removeuserrequestsqueue'. The request details live in
 * userrequests; the queue tables hold (FirstName, LastName, AddedAt) and give the order
 * (oldest first). The queue tables have a foreign key to userrequests, so queue rows are
 * deleted first.
 */
public class DBInterfaceUserRequests {

    private static String queueTable(String requestType) {
        return UserRequest.REMOVE.equals(ChildRequest.normalizeRequestType(requestType))
                ? "removeuserrequestsqueue" : "adduserrequestsqueue";
    }

    /** Saves the request and adds it to the end of its queue. */
    public void storeUserRequest(UserRequest request) {
        String sql = "INSERT INTO userrequests (FirstName, LastName, Email, PhoneNumber, AddressLine1, "
                + "AddressLine2, City, State, ZipCode, AccountType, RequestType, RemovalReason) "
                + "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = Database.getConnection()) {
            conn.setAutoCommit(false);
            try {
                try (PreparedStatement ps = conn.prepareStatement(sql)) {
                    ps.setString(1, request.getFirstName());
                    ps.setString(2, request.getLastName());
                    ps.setString(3, request.getEmail());
                    ps.setString(4, request.getPhone());
                    ps.setString(5, request.getAddressLine1());
                    ps.setString(6, request.getAddressLine2());
                    ps.setString(7, request.getCity());
                    ps.setString(8, request.getState());
                    ps.setString(9, request.getZipCode());
                    ps.setString(10, request.getAccountType());
                    ps.setString(11, request.getRequestType());
                    ps.setString(12, request.getRemovalReason());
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
            throw new DatabaseException("Could not store user request", e);
        }
    }

    /**
     * Retrieves and removes the oldest request of the specified type from the queue
     * (and from userrequests). Returns null if there is no request of that type.
     */
    public UserRequest retrieveUserRequestByType(String requestType) {
        String queue = queueTable(requestType);
        try (Connection conn = Database.getConnection()) {
            conn.setAutoCommit(false);
            try {
                UserRequest request = null;
                try (PreparedStatement ps = conn.prepareStatement(selectQueued(queue) + " LIMIT 1 FOR UPDATE")) {
                    ps.setString(1, ChildRequest.normalizeRequestType(requestType));
                    try (ResultSet rs = ps.executeQuery()) {
                        if (rs.next()) request = map(rs);
                    }
                }
                if (request != null) {
                    delete(conn, "DELETE FROM " + queue + " WHERE FirstName = ? AND LastName = ?", request);
                    delete(conn, "DELETE FROM userrequests WHERE FirstName = ? AND LastName = ?", request);
                }
                conn.commit();
                return request;
            } catch (SQLException e) {
                conn.rollback();
                throw e;
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not retrieve user request", e);
        }
    }

    /** Returns every waiting request of the given type, oldest first, without removing them. */
    public Collection<UserRequest> peekUserRequestsByType(String requestType) {
        List<UserRequest> list = new ArrayList<>();
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(selectQueued(queueTable(requestType)))) {
            ps.setString(1, ChildRequest.normalizeRequestType(requestType));
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) list.add(map(rs));
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not read user request queue", e);
        }
        return list;
    }

    /** Returns the waiting request for this person (of either type), or null. Nothing is removed. */
    public UserRequest retrieveUserRequest(String firstName, String lastName) {
        String sql = "SELECT * FROM userrequests WHERE FirstName = ? AND LastName = ?";
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, firstName);
            ps.setString(2, lastName);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? map(rs) : null;
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not retrieve user request for " + firstName + " " + lastName, e);
        }
    }

    /** Removes the request for this person from its queue and from userrequests (queue rows first). */
    public void deleteUserRequest(String firstName, String lastName) {
        try (Connection conn = Database.getConnection()) {
            conn.setAutoCommit(false);
            try {
                UserRequest key = new UserRequest(firstName, lastName, null, null, null, null, null, null,
                        null, null, null, null);
                delete(conn, "DELETE FROM adduserrequestsqueue WHERE FirstName = ? AND LastName = ?", key);
                delete(conn, "DELETE FROM removeuserrequestsqueue WHERE FirstName = ? AND LastName = ?", key);
                delete(conn, "DELETE FROM userrequests WHERE FirstName = ? AND LastName = ?", key);
                conn.commit();
            } catch (SQLException e) {
                conn.rollback();
                throw e;
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not delete user request for " + firstName + " " + lastName, e);
        }
    }

    // ---- helpers ----

    /** Requests in the given queue, oldest first. Parameter 1 is the request type. */
    private static String selectQueued(String queue) {
        return "SELECT r.* FROM " + queue + " q "
                + "JOIN userrequests r ON r.FirstName = q.FirstName AND r.LastName = q.LastName "
                + "WHERE r.RequestType = ? ORDER BY q.AddedAt";
    }

    private static void delete(Connection conn, String sql, UserRequest request) throws SQLException {
        try (PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, request.getFirstName());
            ps.setString(2, request.getLastName());
            ps.executeUpdate();
        }
    }

    private static UserRequest map(ResultSet rs) throws SQLException {
        return new UserRequest(rs.getString("FirstName"), rs.getString("LastName"),
                rs.getString("Email"), rs.getString("PhoneNumber"), rs.getString("AddressLine1"),
                rs.getString("AddressLine2"), rs.getString("City"), rs.getString("State"),
                rs.getString("ZipCode"), rs.getString("AccountType"),
                rs.getString("RequestType"), rs.getString("RemovalReason"));
    }
}
