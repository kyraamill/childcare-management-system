package childmanagement;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Two-factor login: the password is right, but the user must still type the code that was
 * emailed to them before a session (SessionManager) is started.
 *
 *  1. POST /api/login checks the password and calls {@link #start}. That makes a 6-digit code and
 *     a "challenge" with a long random ID. The code is emailed; only the challenge ID goes back to
 *     the browser. The code itself is never sent to the browser or printed.
 *  2. POST /api/login/verify sends the challenge ID and the typed code to {@link #verify}. Only if
 *     the code matches is the challenge used up and a real session started.
 *
 * A challenge ends after {@link #CODE_LIFETIME}, after {@link #MAX_ATTEMPTS} wrong codes, or once
 * it has been used. Challenges are kept in memory, like sessions.
 */
public final class TwoFactorManager {

    static final Duration CODE_LIFETIME = Duration.ofMinutes(10);
    static final int MAX_ATTEMPTS = 5;
    /** How long someone must wait before asking for the code to be sent again. */
    static final Duration RESEND_WAIT = Duration.ofSeconds(30);

    /** A login that is waiting for its emailed code. */
    public static final class Challenge {
        final String id;
        final LoginCredentials login;
        private String code;
        private Instant expiresAt;
        private Instant sentAt;
        private int wrongAttempts;

        Challenge(String id, LoginCredentials login) {
            this.id = id;
            this.login = login;
        }
    }

    /**
     * Thrown when a code is wrong, expired, or the challenge is unknown. The message is shown to
     * the user. It's an IllegalArgumentException so ApiServer answers with 400 (not 401, which
     * would make the front end think the session ended).
     */
    public static final class VerificationException extends IllegalArgumentException {
        VerificationException(String message) { super(message); }
    }

    private final Map<String, Challenge> challenges = new ConcurrentHashMap<>();
    private final SecureRandom random = new SecureRandom();

    /** Starts a challenge for someone whose password was just accepted. Call {@link #newCode} to get a code to email. */
    public Challenge start(LoginCredentials login) {
        removeExpired();
        // Only one pending login per user, so old emailed codes stop working.
        challenges.values().removeIf(c -> c.login.getUsername().equalsIgnoreCase(login.getUsername()));
        Challenge challenge = new Challenge(newId(), login);
        challenges.put(challenge.id, challenge);
        return challenge;
    }

    /**
     * Makes a fresh 6-digit code for the challenge (replacing any earlier one) and returns it so
     * it can be emailed. Also restarts the expiry time and the wrong-attempt count.
     */
    public synchronized String newCode(Challenge challenge) {
        if (challenge.sentAt != null && challenge.sentAt.plus(RESEND_WAIT).isAfter(Instant.now())) {
            throw new VerificationException("Please wait a few seconds before asking for a new code.");
        }
        challenge.code = String.format("%06d", random.nextInt(1_000_000));
        challenge.sentAt = Instant.now();
        challenge.expiresAt = challenge.sentAt.plus(CODE_LIFETIME);
        challenge.wrongAttempts = 0;
        return challenge.code;
    }

    /** The pending challenge with this ID, or an error if it doesn't exist or has expired. */
    public Challenge find(String challengeId) {
        Challenge challenge = challengeId == null ? null : challenges.get(challengeId);
        if (challenge == null || (challenge.expiresAt != null && challenge.expiresAt.isBefore(Instant.now()))) {
            if (challengeId != null) challenges.remove(challengeId);
            throw new VerificationException("This verification code has expired. Please log in again.");
        }
        return challenge;
    }

    /**
     * Checks a typed code. On success the challenge is used up and its login is returned.
     *
     * @throws VerificationException if the code is wrong (with the attempts left), expired, or used up
     */
    public synchronized LoginCredentials verify(String challengeId, String typedCode) {
        Challenge challenge = find(challengeId);
        String code = typedCode == null ? "" : typedCode.trim();
        // MessageDigest.isEqual takes the same time whether the first or last digit is wrong,
        // so the response time doesn't give hints about the code.
        boolean matches = challenge.code != null && MessageDigest.isEqual(
                code.getBytes(StandardCharsets.UTF_8), challenge.code.getBytes(StandardCharsets.UTF_8));
        if (!matches) {
            challenge.wrongAttempts++;
            int left = MAX_ATTEMPTS - challenge.wrongAttempts;
            if (left <= 0) {
                challenges.remove(challenge.id);
                throw new VerificationException("Too many incorrect codes. Please log in again.");
            }
            throw new VerificationException("The verification code is incorrect. " + left
                    + (left == 1 ? " try" : " tries") + " left.");
        }
        challenges.remove(challenge.id);
        return challenge.login;
    }

    /** Throws a pending login away (the user closed the code dialog, or the email couldn't be sent). */
    public void cancel(String challengeId) {
        if (challengeId != null) challenges.remove(challengeId);
    }

    /** "jan****@gmail.com": enough for the user to recognise their address without showing all of it. */
    static String maskEmail(String email) {
        if (email == null || !email.contains("@")) return "your email address";
        int at = email.indexOf('@');
        return email.substring(0, Math.min(3, at)) + "****" + email.substring(at);
    }

    private void removeExpired() {
        Instant now = Instant.now();
        challenges.values().removeIf(c -> c.expiresAt != null && c.expiresAt.isBefore(now));
    }

    private String newId() {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        return Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
    }
}
