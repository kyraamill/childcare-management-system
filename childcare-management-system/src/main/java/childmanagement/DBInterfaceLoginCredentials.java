package childmanagement;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

/** Communicates with the 'logincredentials' table. */
public class DBInterfaceLoginCredentials {

    public void storeLoginCredential(LoginCredentials credential) {
        String sql = "INSERT INTO logincredentials (username, email, hash_password, role) VALUES (?, ?, ?, ?)";
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, credential.getUsername());
            ps.setString(2, credential.getEmail());
            ps.setString(3, credential.getHashPassword());
            ps.setString(4, credential.getRole());
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new DatabaseException("Could not store login credential for " + credential.getUsername(), e);
        }
    }

    public LoginCredentials retrieveLoginCredential(String username) {
        return retrieveOne("SELECT * FROM logincredentials WHERE username = ?", username);
    }

    public LoginCredentials retrieveLoginCredentialByEmail(String email) {
        return retrieveOne("SELECT * FROM logincredentials WHERE email = ?", email);
    }

    public void updateLoginCredential(LoginCredentials credential) {
        String sql = "UPDATE logincredentials SET email = ?, hash_password = ?, role = ? WHERE username = ?";
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, credential.getEmail());
            ps.setString(2, credential.getHashPassword());
            ps.setString(3, credential.getRole());
            ps.setString(4, credential.getUsername());
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new DatabaseException("Could not update login credential for " + credential.getUsername(), e);
        }
    }

    public void deleteLoginCredential(String username) {
        String sql = "DELETE FROM logincredentials WHERE username = ?";
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, username);
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new DatabaseException("Could not delete login credential for " + username, e);
        }
    }

    private LoginCredentials retrieveOne(String sql, String value) {
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, value);
            try (ResultSet rs = ps.executeQuery()) {
                if (!rs.next()) return null;
                return new LoginCredentials(rs.getString("username"), rs.getString("email"),
                        rs.getString("hash_password"), rs.getString("role"));
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not retrieve login credential", e);
        }
    }
}
