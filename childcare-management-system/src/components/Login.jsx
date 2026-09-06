import { useState } from "react";
import { useNavigate } from "react-router-dom";

export const Login = () => {

    //declares variables for form to recognize and use input
    const navigate = useNavigate();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [errors, setErrors] = useState({});

    //defines what will happen when the submit button (log in) is clicked
    //if username or password is too short, error occurs and user is notified
    //if no errors are noticed, navigate to the administrator page (this login only works for administrators at the moment)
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
        //actual ui for the login form
        //right now create account does nothing (need to ask further questions before implementing it)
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
                    <button className = "login-button" type="submit">Log In</button>
                    <button className = "create-account-button" type ="button">Create Account</button>
        </form>
    );
};