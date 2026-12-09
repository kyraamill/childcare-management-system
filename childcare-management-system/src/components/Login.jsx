import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ChangePasswordDialog, CreateAccountMenu } from "./CreateAccountMenu";
import { api } from "../api";
import { getSessionUser, logout, saveSession } from "../api/session";

//which page each backend role goes to after logging in
function destinationForRole(role) {
    const normalizedRole = (role ?? "").toLowerCase();
    if (normalizedRole.includes("admin")) return "/administrator";
    if (normalizedRole.includes("staff")) return "/staff";
    return "/caretaker";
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
    //the login attempt waiting for its emailed code: {challengeId, maskedEmail}, or null.
    //The code itself is only in the email; the browser never sees it.
    const [challenge, setChallenge] = useState(null);
    const [enteredCode, setEnteredCode] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [resendMessage, setResendMessage] = useState("");
    //a logged-in user who still has a temporary password and must choose a new one before going on.
    //api/client.js also sends people here with ?changePassword=1 if the server refuses a request for that reason.
    const [userNeedingNewPassword, setUserNeedingNewPassword] = useState(() => {
        const user = getSessionUser();
        return searchParams.get("changePassword") === "1" && user?.mustChangePassword ? user : null;
    });

    function handlePasswordChanged() {
        const user = { ...userNeedingNewPassword, mustChangePassword: false };
        saveSession(user);
        setUserNeedingNewPassword(null);
        navigate(destinationForRole(user.role));
    }

    //refusing to change the temporary password logs the user out again
    async function handlePasswordChangeLogout() {
        await logout();
        setUserNeedingNewPassword(null);
        setPassword("");
        navigate("/", { replace: true });
    }

    //ends the code step and goes back to the username/password form
    function closeVerification(credentialsError = "") {
        setChallenge(null);
        setEnteredCode("");
        setResendMessage("");
        setErrors(credentialsError ? { credentials: credentialsError } : {});
    }

    //step 2: the server checks the typed code (POST /api/login/verify). Only if it matches does the
    //server start a session and the browser store its SESSION cookie (see docs/SESSIONS.md).
    async function handleVerify() {
        if (!/^\d{6}$/.test(enteredCode.trim())) {
            setErrors({ twoFactor: "Enter the 6-digit code from the email." });
            return;
        }
        setIsSubmitting(true);
        try {
            const user = await api.auth.verifyCode(challenge.challengeId, enteredCode.trim());
            saveSession(user);
            if (user.mustChangePassword) {
                //first login with a temporary password: it must be changed before going any further
                setChallenge(null);
                setEnteredCode("");
                setErrors({});
                setUserNeedingNewPassword(user);
                return;
            }
            navigate(destinationForRole(user.role));
        } catch (error) {
            //an expired code or too many wrong tries ends this login attempt
            if (/log in again/i.test(error.message)) closeVerification(error.message);
            else setErrors({ twoFactor: error.message });
        } finally {
            setIsSubmitting(false);
        }
    }

    async function handleResend() {
        setResendMessage("");
        setErrors({});
        try {
            await api.auth.resendCode(challenge.challengeId);
            setEnteredCode("");
            setResendMessage(`A new code was sent to ${challenge.maskedEmail}.`);
        } catch (error) {
            if (/log in again|couldn't be sent|isn't set up/i.test(error.message)) closeVerification(error.message);
            else setErrors({ twoFactor: error.message });
        }
    }

    //defines what will happen when the submit button (log in) is clicked
    //if username or password is too short, error occurs and user is notified
    //if no errors are noticed, the username and password are checked by the backend (POST /api/login),
    //which emails a verification code to the address on the account
    async function handleSubmit(event) {
        event.preventDefault();

        if (challenge) {
            await handleVerify();
            return;
        }

        const nextErrors = {};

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

        setIsSubmitting(true);
        try {
            const nextChallenge = await api.auth.login(normalizedUsername, password);
            setChallenge(nextChallenge);
            setEnteredCode("");
            setResendMessage("");
        } catch (error) {
            //401 = wrong username or password; anything else = the email couldn't be sent or the backend failed
            setErrors({ credentials: error.message });
        } finally {
            setIsSubmitting(false);
        }
    }

    //closing the verification step cancels the login; no session was started, so just discard the attempt
    function handleVerificationClose() {
        api.auth.cancelLogin(challenge.challengeId).catch(() => {});
        closeVerification();
    }

    return (
        <>
            <form className="login-form" onSubmit={handleSubmit}>
                    {sessionExpired && !challenge && <p className="field-error" role="status">Your session has ended. Please log in again.</p>}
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
                    {challenge && (
                        <div className="two-factor-backdrop">
                            <section className="two-factor-panel" role="dialog" aria-modal="true" aria-labelledby="two-factor-title" aria-live="polite">
                                <button className="two-factor-close" type="button" aria-label="Close verification dialog" onClick={handleVerificationClose}>X</button>
                                <p id="two-factor-title" className="two-factor-heading">Two-factor verification</p>
                                <p>An email with a 6-digit verification code was sent to {challenge.maskedEmail}. The code expires in 10 minutes.</p>
                                <label htmlFor="verification-code">Verification code</label>
                                <input
                                    id="verification-code"
                                    name="verificationCode"
                                    type="text"
                                    inputMode="numeric"
                                    value={enteredCode}
                                    autoComplete="one-time-code"
                                    onChange={(event) => {
                                        setEnteredCode(event.target.value.replace(/\D/g, "").slice(0, 6));
                                        setErrors((currentErrors) => ({ ...currentErrors, twoFactor: "" }));
                                    }}
                                    maxLength={6}
                                    autoFocus
                                    aria-invalid={Boolean(errors.twoFactor)}
                                    aria-describedby={errors.twoFactor ? "two-factor-error" : undefined}
                                    required
                                />
                                {errors.twoFactor && <p id="two-factor-error" className="field-error">{errors.twoFactor}</p>}
                                {resendMessage && <p role="status">{resendMessage}</p>}
                                <button className="login-button" type="submit" disabled={isSubmitting}>{isSubmitting ? "Checking..." : "Verify Code"}</button>
                                <button className="two-factor-resend" type="button" onClick={handleResend}>Didn&apos;t get it? Send a new code</button>
                            </section>
                        </div>
                    )}
                    {!challenge && <button className="login-button" type="submit" disabled={isSubmitting}>{isSubmitting ? "Sending code..." : "Log In"}</button>}
            </form>
            <CreateAccountMenu showCreateAccount showChangePassword={false}></CreateAccountMenu>
            {userNeedingNewPassword && (
                <ChangePasswordDialog
                    show
                    required
                    currentPassword={password}
                    onChanged={handlePasswordChanged}
                    onClose={handlePasswordChangeLogout}
                />
            )}
        </>
    );
};