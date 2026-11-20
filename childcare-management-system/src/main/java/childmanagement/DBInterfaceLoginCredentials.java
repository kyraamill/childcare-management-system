package childmanagement;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;

/**
 * Communicates with the 'logincredentials' table.
 * Role is one of 'Admin', 'Staff', 'Caretaker'. Password holds the PasswordHasher hash.
 */
public class DBInterfaceLoginCredentials {

    public void storeLoginCredential(LoginCredentials credential) {
        String sql = "INSERT INTO logincredentials (Username, Email, Password, Role) VALUES (?, ?, ?, ?)";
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
        return retrieveOne("SELECT * FROM logincredentials WHERE Username = ?", username);
    }

    /** Email is not unique, so this returns the first matching account. */
    public LoginCredentials retrieveLoginCredentialByEmail(String email) {
        return retrieveOne("SELECT * FROM logincredentials WHERE Email = ? ORDER BY Username LIMIT 1", email);
    }

    public void updateLoginCredential(LoginCredentials credential) {
        String sql = "UPDATE logincredentials SET Email = ?, Password = ?, Role = ? WHERE Username = ?";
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
        String sql = "DELETE FROM logincredentials WHERE Username = ?";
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
                return new LoginCredentials(rs.getString("Username"), rs.getString("Email"),
                        rs.getString("Password"), rs.getString("Role"));
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not retrieve login credential", e);
        }
    }
}
