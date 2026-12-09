package childmanagement;

import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Keeps track of who is logged in, separately for every browser. See docs/SESSIONS.md for the
 * full explanation; in short:
 *
 *  1. When someone logs in, {@link #create} makes a new Session and a long random ID for it.
 *     The ID is sent to the browser in a cookie ("SESSION=<id>").
 *  2. The browser automatically sends that cookie back with every request.
 *  3. For each request, {@link #find} looks the ID up here to learn who is asking.
 *  4. Logging out ({@link #remove}) or being idle too long ends the session.
 *
 * Sessions are kept in memory, so restarting the server logs everyone out.
 */
public final class SessionManager {

    /** A session ends after this long without any requests. */
    static final Duration IDLE_TIMEOUT = Duration.ofMinutes(60);

    /**
     * Who a session belongs to. firstName/lastName come from the user's staff or primary
     * caretaker record (null for the administrator) and are used for permission checks such as
     * "is this caretaker the primary caretaker of that child?".
     */
    public static final class Session {
        final String id;
        final String username;
        final String email;
        final String role;
        final String firstName;
        final String lastName;
        final Instant createdAt = Instant.now();
        /** Updated on every request; volatile because different server threads read and write it. */
        volatile Instant lastUsed = Instant.now();
        /**
         * True while the user is still on a temporary password. ApiServer then refuses every route
         * except changing the password, /api/me and logging out. Cleared when they change it.
         */
        volatile boolean mustChangePassword;

        Session(String id, LoginCredentials login, String firstName, String lastName) {
            this.id = id;
            this.username = login.getUsername();
            this.email = login.getEmail();
            this.role = login.getRole();
            this.firstName = firstName;
            this.lastName = lastName;
            this.mustChangePassword = login.isMustChangePassword();
        }

        public boolean hasRole(String expectedRole) {
            return role != null && role.equalsIgnoreCase(expectedRole);
        }

        boolean isExpired(Instant now) {
            return lastUsed.plus(IDLE_TIMEOUT).isBefore(now);
        }
    }

    /**
     * Session ID -> Session. ConcurrentHashMap because the server handles several requests at
     * the same time (on different threads), and a normal HashMap can be corrupted if two threads
     * change it at once.
     */
    private final Map<String, Session> sessions = new ConcurrentHashMap<>();

    /** SecureRandom (not Random) so session IDs can't be predicted. */
    private final SecureRandom random = new SecureRandom();

    /** Starts a new session for a user who just logged in, and returns it. */
    public Session create(LoginCredentials login, String firstName, String lastName) {
        removeExpired();
        Session session = new Session(newId(), login, firstName, lastName);
        sessions.put(session.id, session);
        return session;
    }

    /**
     * Returns the session with this ID, or null if there is none or it has expired.
     * Finding a session counts as using it, so its idle timer starts again.
     */
    public Session find(String id) {
        if (id == null) return null;
        Session session = sessions.get(id);
        if (session == null) return null;
        Instant now = Instant.now();
        if (session.isExpired(now)) {
            sessions.remove(id);
            return null;
        }
        session.lastUsed = now;
        return session;
    }

    /** Ends a session (logout). */
    public void remove(String id) {
        if (id != null) sessions.remove(id);
    }

    /** Ends every session for a user, e.g. after their password changes or their account is archived. */
    public void removeAllFor(String username) {
        sessions.values().removeIf(session -> session.username.equalsIgnoreCase(username));
    }

    /** The user replaced their temporary password: unlock all of their sessions. */
    public void clearMustChangePassword(String username) {
        for (Session session : sessions.values()) {
            if (session.username.equalsIgnoreCase(username)) session.mustChangePassword = false;
        }
    }

    /** How many people are logged in right now (printed by the server, useful for testing). */
    public int activeCount() {
        removeExpired();
        return sessions.size();
    }

    private void removeExpired() {
        Instant now = Instant.now();
        sessions.values().removeIf(session -> session.isExpired(now));
    }

    /**
     * 32 random bytes (256 bits) written as URL-safe text, e.g. "q3Zk9...". That's far too many
     * possibilities for anyone to guess a valid ID.
     */
    private String newId() {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
