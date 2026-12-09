package childmanagement;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;

/**
 * Communicates with the 'logincredentials' table.
 * Role is one of 'Admin', 'Staff', 'Caretaker'. Password holds the PasswordHasher hash.
 * MustChangePassword is 1 while the password is a temporary one the system generated.
 */
public class DBInterfaceLoginCredentials {

    /**
     * Adds the MustChangePassword column to a database created before it existed, so nobody has
     * to re-run schema.sql (which drops every table). Existing accounts get 0 (not forced to change).
     * Called once when the API server starts.
     */
    public void ensureMustChangePasswordColumn() {
        String check = "SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS "
                + "WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'logincredentials' AND COLUMN_NAME = 'MustChangePassword'";
        try (Connection conn = Database.getConnection();
             Statement st = conn.createStatement();
             ResultSet rs = st.executeQuery(check)) {
            rs.next();
            if (rs.getInt(1) == 0) {
                st.executeUpdate("ALTER TABLE logincredentials ADD COLUMN MustChangePassword tinyint(1) NOT NULL DEFAULT '0'");
                System.out.println("Added the MustChangePassword column to logincredentials.");
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not add the MustChangePassword column to logincredentials", e);
        }
    }

    public void storeLoginCredential(LoginCredentials credential) {
        String sql = "INSERT INTO logincredentials (Username, Email, Password, Role, MustChangePassword) VALUES (?, ?, ?, ?, ?)";
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, credential.getUsername());
            ps.setString(2, credential.getEmail());
            ps.setString(3, credential.getHashPassword());
            ps.setString(4, credential.getRole());
            ps.setBoolean(5, credential.isMustChangePassword());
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
        String sql = "UPDATE logincredentials SET Email = ?, Password = ?, Role = ?, MustChangePassword = ? WHERE Username = ?";
        try (Connection conn = Database.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, credential.getEmail());
            ps.setString(2, credential.getHashPassword());
            ps.setString(3, credential.getRole());
            ps.setBoolean(4, credential.isMustChangePassword());
            ps.setString(5, credential.getUsername());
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
                        rs.getString("Password"), rs.getString("Role"), rs.getBoolean("MustChangePassword"));
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not retrieve login credential", e);
        }
    }
}
