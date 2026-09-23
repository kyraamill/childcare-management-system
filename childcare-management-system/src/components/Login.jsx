import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CreateAccountMenu } from "./CreateAccountMenu";

export const Login = () => {

    //declares variables for form to recognize and use input
    const navigate = useNavigate();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [errors, setErrors] = useState({});
    const [verificationCode, setVerificationCode] = useState("");
    const [enteredCode, setEnteredCode] = useState("");
    const [verificationDestination, setVerificationDestination] = useState("");
    const [verificationDisplayName, setVerificationDisplayName] = useState("");

    //defines what will happen when the submit button (log in) is clicked
    //if username or password is too short, error occurs and user is notified
    //if no errors are noticed, navigate to the administrator page (this login only works for administrators at the moment)
    function handleSubmit(event) {
        event.preventDefault();

        const nextErrors = {};

        if (verificationCode) {
            if (enteredCode !== verificationCode) {
                setErrors({ twoFactor: "The verification code is incorrect." });
                return;
            }

            if (verificationDestination === "/staff") {
                sessionStorage.setItem("staffDisplayName", verificationDisplayName);
            }
            if (verificationDestination === "/caretaker") {
                sessionStorage.setItem("caretakerDisplayName", verificationDisplayName);
            }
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

        const isAdmin = normalizedUsername === "Admin12" && password === "Admin1234";
        const isStaff = (normalizedUsername === "Staff12" || normalizedUsername === "JohnD03") && password === "Staff1234";
        const isCaretaker = normalizedUsername === "JaneD03" && password === "Care1234";

        if (!isAdmin && !isStaff && !isCaretaker) {
            nextErrors.credentials = "Use valid administrator or staff credentials to continue.";
        }

        setErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
            return;
        }

        const nextVerificationCode = String(Math.floor(100000 + Math.random() * 900000));
        setVerificationCode(nextVerificationCode);
        setEnteredCode("");
        setVerificationDestination(isStaff ? "/staff" : isCaretaker ? "/caretaker" : "/administrator");
        setVerificationDisplayName(normalizedUsername === "JohnD03" ? "John Doe" : normalizedUsername === "JaneD03" ? "Jane Doe" : "Firstname Lastname");
    }

    function handleVerificationClose() {
        setVerificationCode("");
        setEnteredCode("");
        setVerificationDestination("");
        setVerificationDisplayName("");
        setErrors({});
    }

    return (
        <>
            <form className="login-form" onSubmit={handleSubmit}>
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
                                <p>An email with a verification code was sent to exa****@gmail.com.</p>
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