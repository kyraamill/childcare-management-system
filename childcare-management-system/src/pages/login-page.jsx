import { useState } from "react";
import { useNavigate } from "react-router-dom";

function LoginPage() {
    const navigate = useNavigate();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [errors, setErrors] = useState({});

    function handleSubmit(event) {
        event.preventDefault();

        const nextErrors = {};

        if (username.trim().length < 4) {
            nextErrors.username = "Username must be at least 4 characters.";
        }

        if (password.length < 6) {
            nextErrors.password = "Password must be at least 6 characters.";
        }

        setErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
            return;
        }

        navigate("/administrator");
    }

    return (
        <main className="login-page">
            <section className="login-panel" aria-labelledby="login-title">
                <div className="login-intro">
                    <p className="eyebrow">Smart Children</p>
                    <h1 id="login-title">Welcome back</h1>
                    <p>Please sign in below.</p>
                </div>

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

                    <button type="submit">Log in</button>
                </form>
            </section>
        </main>
    );
}

export default LoginPage;