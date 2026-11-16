package childmanagement;

/** Unchecked wrapper for SQL errors so callers don't need try/catch around every database call. */
public class DatabaseException extends RuntimeException {
    public DatabaseException(String message, Throwable cause) {
        super(message, cause);
    }

    public DatabaseException(String message) {
        super(message);
    }
}
