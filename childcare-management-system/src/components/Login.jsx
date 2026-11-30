import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { CreateAccountMenu } from "./CreateAccountMenu";
import { api } from "../api";
import { logout, saveSession } from "../api/session";

//which page each backend role goes to after logging in
function destinationForRole(role) {
    const normalizedRole = (role ?? "").toLowerCase();
    if (normalizedRole.includes("admin")) return "/administrator";
    if (normalizedRole.includes("staff")) return "/staff";
    return "/caretaker";
}

//shows the first 3 characters of the email, e.g. "Jan****@gmail.com"
function maskEmail(email) {
    if (!email || !email.includes("@")) return "your email address";
    const [name, domain] = email.split("@");
    return `${name.slice(0, 3)}****@${domain}`;
}

export const Login = () => {

    //declares variables for form to recognize and use input
    const navigate = useNavigate();
    //api/client.js sends people here with ?expired=1 when the server says they aren't logged in
    const [searchParams] = useSearchParams();
    const sessionExpired = searchParams.get("expired") === "1";
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [errors, setErrors] = useState({});
    const [verificationCode, setVerificationCode] = useState("");
    const [enteredCode, setEnteredCode] = useState("");
    const [verificationDestination, setVerificationDestination] = useState("");
    const [verifiedUser, setVerifiedUser] = useState(null);

    //defines what will happen when the submit button (log in) is clicked
    //if username or password is too short, error occurs and user is notified
    //if no errors are noticed, the username and password are checked by the backend (POST /api/login).
    //If they're right, the server starts a session and the browser stores its SESSION cookie
    //(see docs/SESSIONS.md); after that every request is made as this user.
    async function handleSubmit(event) {
        event.preventDefault();

        const nextErrors = {};

        if (verificationCode) {
            if (enteredCode !== verificationCode) {
                setErrors({ twoFactor: "The verification code is incorrect." });
                return;
            }

            saveSession(verifiedUser);
            navigate(verificationDestination);
            return;
        }

        const normalizedUsername = username.trim();

        if (normalizedUsername.length < 4) {
            nextErrors.username = "Username must be at least 4 characters.";
        } else if (!/\d{2}$/.test(normalizedUsername)) {
            nextErrors.username = "Username is incorrect format, 2 digits are required at the end.";
        }

        if (password.length < 6) {
            nextErrors.password = "Password must be at least 6 characters.";
        }

        setErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
            return;
        }

        let user;
        try {
            user = await api.auth.login(normalizedUsername, password);
        } catch (error) {
            //401 = wrong username or password; anything else = the backend couldn't be reached or failed
            setErrors({ credentials: error.message });
            return;
        }

        const nextVerificationCode = String(Math.floor(100000 + Math.random() * 900000));
        setVerificationCode(nextVerificationCode);
        setEnteredCode("");
        setVerificationDestination(destinationForRole(user.role));
        setVerifiedUser(user);
    }

    //closing the verification step cancels the login, so end the session the password check started
    function handleVerificationClose() {
        logout();
        setVerificationCode("");
        setEnteredCode("");
        setVerificationDestination("");
        setVerifiedUser(null);
        setErrors({});
    }

    return (
        <>
            <form className="login-form" onSubmit={handleSubmit}>
                    {sessionExpired && !verificationCode && <p className="field-error" role="status">Your session has ended. Please log in again.</p>}
                    <label htmlFor="username">Username</label>
                    <input
                        id="username"
                        name="username"
                        type="text"
                        value={username}
                        onChange={(event) => setUsername(event.target.value)}
                        autoComplete="username"
                        minLength={4}
                        aria-invalid={Boolean(errors.username)}
                        aria-describedby={errors.username ? "username-error" : undefined}
                        required
                    />
                    {errors.username && <p id="username-error" className="field-error">{errors.username}</p>}

                    <label htmlFor="password">Password</label>
                    <input
                        id="password"
                        name="password"
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        autoComplete="current-password"
                        minLength={6}
                        aria-invalid={Boolean(errors.password)}
                        aria-describedby={errors.password ? "password-error" : undefined}
                        required
                    />
                    {errors.password && <p id="password-error" className="field-error">{errors.password}</p>}
                    {errors.credentials && <p id="credentials-error" className="field-error">{errors.credentials}</p>}
                    {verificationCode && (
                        <div className="two-factor-backdrop">
                            <section className="two-factor-panel" role="dialog" aria-modal="true" aria-labelledby="two-factor-title" aria-live="polite">
                                <button className="two-factor-close" type="button" aria-label="Close verification dialog" onClick={handleVerificationClose}>X</button>
                                <p id="two-factor-title" className="two-factor-heading">Two-factor verification</p>
                                <p>An email with a verification code was sent to {maskEmail(verifiedUser?.email)}.</p>
                                <strong className="two-factor-code">{verificationCode}</strong>
                                <label htmlFor="verification-code">Verification code</label>
                                <input
                                    id="verification-code"
                                    name="verificationCode"
                                    type="text"
                                    inputMode="numeric"
                                    value={enteredCode}
                                    onChange={(event) => {
                                        setEnteredCode(event.target.value);
                                        setErrors((currentErrors) => ({ ...currentErrors, twoFactor: "" }));
                                    }}
                                    maxLength={6}
                                    autoFocus
                                    aria-invalid={Boolean(errors.twoFactor)}
                                    aria-describedby={errors.twoFactor ? "two-factor-error" : undefined}
                                    required
                                />
                                {errors.twoFactor && <p id="two-factor-error" className="field-error">{errors.twoFactor}</p>}
                                <button className="login-button" type="submit">Verify Code</button>
                            </section>
                        </div>
                    )}
                    {!verificationCode && <button className="login-button" type="submit">Log In</button>}
            </form>
            <CreateAccountMenu showCreateAccount showChangePassword={false}></CreateAccountMenu>
        </>
    );
};