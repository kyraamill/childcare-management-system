package childmanagement;

import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.sql.Statement;

/**
 * Hands out JDBC connections for the DBInterface classes.
 *
 * Configure with system properties (-Ddb.url=... -Ddb.user=... -Ddb.password=...)
 * or environment variables DB_URL, DB_USER, DB_PASSWORD.
 */
public final class Database {
    private static final String DEFAULT_URL = "jdbc:mysql://localhost:3306/childcare";

    private Database() { }

    private static String setting(String property, String envVar, String fallback) {
        String value = System.getProperty(property);
        if (value == null || value.isEmpty()) value = System.getenv(envVar);
        return (value == null || value.isEmpty()) ? fallback : value;
    }

    public static Connection getConnection() {
        try {
            return DriverManager.getConnection(
                    setting("db.url", "DB_URL", DEFAULT_URL),
                    setting("db.user", "DB_USER", "root"),
                    setting("db.password", "DB_PASSWORD", ""));
        } catch (SQLException e) {
            throw new DatabaseException("Could not connect to the database", e);
        }
    }

    /** Creates any missing tables by running schema.sql from the classpath. */
    public static void initializeSchema() {
        String script;
        try (InputStream in = Database.class.getResourceAsStream("/schema.sql")) {
            if (in == null) throw new DatabaseException("schema.sql not found on the classpath");
            script = new String(in.readAllBytes(), StandardCharsets.UTF_8);
        } catch (IOException e) {
            throw new DatabaseException("Could not read schema.sql", e);
        }
        // Drop comment lines, then run each statement.
        StringBuilder sql = new StringBuilder();
        for (String line : script.split("\n")) {
            if (!line.trim().startsWith("--")) sql.append(line).append('\n');
        }
        try (Connection conn = getConnection(); Statement st = conn.createStatement()) {
            for (String statement : sql.toString().split(";")) {
                if (!statement.trim().isEmpty()) st.execute(statement);
            }
        } catch (SQLException e) {
            throw new DatabaseException("Could not create the database tables", e);
        }
    }
}
