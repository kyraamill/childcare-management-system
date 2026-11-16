package childmanagement;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

/** Communicates with the 'userrequests' table, which works as a queue (oldest request first). */
public class DBInterfaceUserRequests {

    public void storeUserRequest(UserRequest request) {
        String sql = "INSERT INTO userrequests (first_name, last_name, email, phone, address_line1, "
                + "address_line2, city, state, zipcode, account_type, request_type, removal_reason) "
                + "VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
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
        } catch (SQLException e) {
            throw new DatabaseException("Could not store user request", e);
        }
    }

    /**
     * Retrieves and removes the oldest request of the specified type from the queue.
     * Returns null if there is no request of that type.
     */
    public UserRequest retrieveUserRequestByType(String requestType) {
        try (Connection conn = Database.getConnection()) {
            conn.setAutoCommit(false);
            try {
                UserRequest request = null;
                long id = -1;
                try (PreparedStatement ps = conn.prepareStatement(
                        "SELECT * FROM userrequests WHERE request_type = ? ORDER BY id LIMIT 1")) {
                    ps.setString(1, requestType);
                    try (ResultSet rs = ps.executeQuery()) {
                        if (rs.next()) {
                            id = rs.getLong("id");
                            request = new UserRequest(rs.getString("first_name"), rs.getString("last_name"),
                                    rs.getString("email"), rs.getString("phone"), rs.getString("address_line1"),
                                    rs.getString("address_line2"), rs.getString("city"), rs.getString("state"),
                                    rs.getString("zipcode"), rs.getString("account_type"),
                                    rs.getString("request_type"), rs.getString("removal_reason"));
                        }
                    }
                }
                if (request != null) {
                    try (PreparedStatement ps = conn.prepareStatement("DELETE FROM userrequests WHERE id = ?")) {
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
            throw new DatabaseException("Could not retrieve user request", e);
        }
    }
}
