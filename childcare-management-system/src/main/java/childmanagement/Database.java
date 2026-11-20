package childmanagement;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.Properties;

/**
 * Hands out JDBC connections for the DBInterface classes.
 *
 * Connection settings come from db.properties (copy db.properties.example and fill it in).
 * The file is found in the folder you run java from; -Ddb.config=path/to/file overrides that.
 * A system property (-Ddb.url=...) or environment variable (DB_URL, ...) overrides a value in the file.
 */
public final class Database {
    private static final Properties CONFIG = loadConfig();

    private Database() { }

    private static Properties loadConfig() {
        Properties props = new Properties();
        Path file = Path.of(System.getProperty("db.config", "db.properties"));
        if (Files.exists(file)) {
            try (InputStream in = Files.newInputStream(file)) {
                props.load(in);
            } catch (IOException e) {
                throw new DatabaseException("Could not read " + file.toAbsolutePath(), e);
            }
        } else {
            System.err.println("Warning: " + file.toAbsolutePath() + " not found; copy db.properties.example "
                    + "to db.properties and fill in your MySQL details.");
        }
        return props;
    }

    private static String setting(String key, String envVar, String fallback) {
        String value = System.getProperty(key);
        if (value == null || value.isEmpty()) value = System.getenv(envVar);
        if (value == null || value.isEmpty()) value = CONFIG.getProperty(key);
        return (value == null || value.isEmpty()) ? fallback : value.trim();
    }

    public static Connection getConnection() {
        String url = setting("db.url", "DB_URL", "jdbc:mysql://localhost:3306/childcare");
        try {
            return DriverManager.getConnection(url,
                    setting("db.user", "DB_USER", "root"),
                    setting("db.password", "DB_PASSWORD", ""));
        } catch (SQLException e) {
            throw new DatabaseException("Could not connect to the database at " + url, e);
        }
    }

    // Tables are created by running database/schema.sql in MySQL Workbench (see database/README.md).
    // That script starts with DROP TABLE for every table, so it must never be run automatically.
}
