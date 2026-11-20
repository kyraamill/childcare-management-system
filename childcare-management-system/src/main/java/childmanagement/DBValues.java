package childmanagement;

/**
 * Conversions between the Java model and values stored in the database (see database/schema.sql).
 */
final class DBValues {
    private DBValues() { }

    /** ArchivedStatus columns hold 'Active' or 'Archived'; the Java classes use a boolean. */
    static final String ACTIVE = "Active";
    static final String ARCHIVED = "Archived";

    static String archivedStatus(boolean archived) {
        return archived ? ARCHIVED : ACTIVE;
    }

    static boolean isArchived(String archivedStatus) {
        return ARCHIVED.equalsIgnoreCase(archivedStatus);
    }
}
