package childmanagement;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.Socket;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Base64;
import java.util.Properties;
import java.util.UUID;
import javax.net.ssl.SSLParameters;
import javax.net.ssl.SSLSocket;
import javax.net.ssl.SSLSocketFactory;

/**
 * Sends plain-text emails through an SMTP server (for example Gmail), using only the Java
 * standard library, so no extra jar is needed in lib/.
 *
 * Settings come from mail.properties (copy mail.properties.example and fill it in). The file is
 * found in the folder you run java from; -Dmail.config=path/to/file overrides that. A system
 * property (-Dmail.password=...) or environment variable (MAIL_PASSWORD, ...) overrides a value
 * in the file. mail.properties is in .gitignore, so the password is never committed.
 *
 * How sending works (the SMTP conversation, RFC 5321):
 *   connect (TLS) -> EHLO -> AUTH LOGIN -> MAIL FROM -> RCPT TO -> DATA -> message -> "." -> QUIT
 * Every command gets a reply that starts with a 3-digit code; 2xx/3xx mean OK.
 */
public final class EmailSender {

    private static final int TIMEOUT_MILLIS = 15_000;
    private static final Properties CONFIG = loadConfig();

    private EmailSender() { }

    /** True when the SMTP host, username and password have all been filled in. */
    public static boolean isConfigured() {
        return setting("mail.host", "MAIL_HOST", null) != null
                && setting("mail.username", "MAIL_USERNAME", null) != null
                && setting("mail.password", "MAIL_PASSWORD", null) != null;
    }

    /**
     * Sends one plain-text email.
     *
     * @throws IllegalStateException if mail.properties isn't filled in
     * @throws IOException if the SMTP server can't be reached or rejects the email
     */
    public static void send(String to, String subject, String body) throws IOException {
        if (!isConfigured()) {
            throw new IllegalStateException("Email sending isn't set up on the server. Copy mail.properties.example "
                    + "to mail.properties and fill in the SMTP details.");
        }
        // A line break in an address or subject would let someone add their own email headers.
        if (to == null || !to.matches("[^\\s<>@]+@[^\\s<>@]+") || subject.contains("\r") || subject.contains("\n")) {
            throw new IllegalArgumentException("Invalid email address: " + to);
        }

        String host = setting("mail.host", "MAIL_HOST", null);
        String security = setting("mail.security", "MAIL_SECURITY", "ssl").toLowerCase();
        int port = Integer.parseInt(setting("mail.port", "MAIL_PORT", security.equals("starttls") ? "587" : "465"));
        String username = setting("mail.username", "MAIL_USERNAME", null);
        String password = setting("mail.password", "MAIL_PASSWORD", null);
        String from = setting("mail.from", "MAIL_FROM", username);
        String fromName = setting("mail.fromName", "MAIL_FROM_NAME", "Smart Children");

        Socket socket = null;
        try {
            if (security.equals("starttls")) {
                // Port 587: start unencrypted, then ask the server to switch to TLS.
                socket = new Socket();
                socket.connect(new InetSocketAddress(host, port), TIMEOUT_MILLIS);
                socket.setSoTimeout(TIMEOUT_MILLIS);
                Smtp plain = new Smtp(socket);
                plain.expect(220);
                plain.command("EHLO localhost", 250);
                plain.command("STARTTLS", 220);
                socket = upgradeToTls(socket, host, port);
            } else {
                // Port 465: TLS from the very first byte.
                socket = upgradeToTls(null, host, port);
            }

            Smtp smtp = new Smtp(socket);
            if (!security.equals("starttls")) smtp.expect(220);
            smtp.command("EHLO localhost", 250);
            smtp.command("AUTH LOGIN", 334);
            smtp.command(base64(username), 334);
            smtp.command(base64(password), 235, "SMTP login failed. Check mail.username and mail.password "
                    + "(Gmail needs an App Password, not your normal password).");
            smtp.command("MAIL FROM:<" + from + ">", 250);
            smtp.command("RCPT TO:<" + to + ">", 250);
            smtp.command("DATA", 354);
            smtp.write(message(fromName, from, to, subject, body));
            smtp.command(".", 250);
            smtp.command("QUIT", 221);
        } finally {
            if (socket != null) {
                try { socket.close(); } catch (IOException ignored) { }
            }
        }
    }

    /** Wraps a socket (or opens a new one) in TLS and checks the server's certificate matches the host. */
    private static Socket upgradeToTls(Socket plain, String host, int port) throws IOException {
        SSLSocketFactory factory = (SSLSocketFactory) SSLSocketFactory.getDefault();
        SSLSocket tls;
        if (plain == null) {
            tls = (SSLSocket) factory.createSocket();
            tls.connect(new InetSocketAddress(host, port), TIMEOUT_MILLIS);
        } else {
            tls = (SSLSocket) factory.createSocket(plain, host, port, true);
        }
        // Without this, Java accepts any valid certificate, even one for a different site.
        SSLParameters params = tls.getSSLParameters();
        params.setEndpointIdentificationAlgorithm("HTTPS");
        tls.setSSLParameters(params);
        tls.setSoTimeout(TIMEOUT_MILLIS);
        tls.startHandshake();
        return tls;
    }

    /** The email itself: headers, a blank line, then the body. Lines starting with "." are doubled (RFC 5321). */
    private static String message(String fromName, String from, String to, String subject, String body) {
        StringBuilder sb = new StringBuilder();
        sb.append("From: ").append(fromName).append(" <").append(from).append(">\r\n");
        sb.append("To: <").append(to).append(">\r\n");
        sb.append("Subject: ").append(subject).append("\r\n");
        sb.append("Date: ").append(DateTimeFormatter.RFC_1123_DATE_TIME.format(ZonedDateTime.now())).append("\r\n");
        sb.append("Message-ID: <").append(UUID.randomUUID()).append("@").append(from.substring(from.indexOf('@') + 1)).append(">\r\n");
        sb.append("MIME-Version: 1.0\r\n");
        sb.append("Content-Type: text/plain; charset=UTF-8\r\n");
        sb.append("Content-Transfer-Encoding: 8bit\r\n");
        sb.append("\r\n");
        for (String line : body.replace("\r\n", "\n").split("\n", -1)) {
            if (line.startsWith(".")) sb.append('.');
            sb.append(line).append("\r\n");
        }
        return sb.toString();
    }

    private static String base64(String s) {
        return Base64.getEncoder().encodeToString(s.getBytes(StandardCharsets.UTF_8));
    }

    /** Reads and writes SMTP lines on one socket. */
    private static final class Smtp {
        private final BufferedReader in;
        private final OutputStream out;

        Smtp(Socket socket) throws IOException {
            this.in = new BufferedReader(new InputStreamReader(socket.getInputStream(), StandardCharsets.UTF_8));
            this.out = socket.getOutputStream();
        }

        void write(String text) throws IOException {
            out.write(text.getBytes(StandardCharsets.UTF_8));
            out.flush();
        }

        void command(String line, int expectedCode) throws IOException {
            command(line, expectedCode, null);
        }

        void command(String line, int expectedCode, String failureMessage) throws IOException {
            write(line + "\r\n");
            expect(expectedCode, failureMessage);
        }

        void expect(int expectedCode) throws IOException {
            expect(expectedCode, null);
        }

        /** Reads one reply. A reply can span several lines: "250-..." lines continue, "250 ..." ends it. */
        void expect(int expectedCode, String failureMessage) throws IOException {
            String line;
            StringBuilder reply = new StringBuilder();
            do {
                line = in.readLine();
                if (line == null) throw new IOException("The SMTP server closed the connection.");
                reply.append(line).append(' ');
            } while (line.length() >= 4 && line.charAt(3) == '-');
            int code = line.length() >= 3 ? Integer.parseInt(line.substring(0, 3)) : -1;
            // RCPT TO may answer 251 ("will forward"), which is also fine.
            if (code != expectedCode && !(expectedCode == 250 && code == 251)) {
                throw new IOException(failureMessage != null ? failureMessage
                        : "The SMTP server refused the email: " + reply.toString().trim());
            }
        }
    }

    private static Properties loadConfig() {
        Properties props = new Properties();
        Path file = Path.of(System.getProperty("mail.config", "mail.properties"));
        if (Files.exists(file)) {
            try (InputStream in = Files.newInputStream(file)) {
                props.load(in);
            } catch (IOException e) {
                throw new IllegalStateException("Could not read " + file.toAbsolutePath(), e);
            }
        } else {
            System.err.println("Warning: " + file.toAbsolutePath() + " not found; logging in will fail until you copy "
                    + "mail.properties.example to mail.properties and fill in your SMTP details.");
        }
        return props;
    }

    private static String setting(String key, String envVar, String fallback) {
        String value = System.getProperty(key);
        if (value == null || value.isEmpty()) value = System.getenv(envVar);
        if (value == null || value.isEmpty()) value = CONFIG.getProperty(key);
        return (value == null || value.isBlank()) ? fallback : value.trim();
    }
}
