import { Login } from "../components/Login";

function LoginPage() {
    return (
        <main className="login-page">
            <section className="login-platform-panel" aria-labelledby="platform-title">
                <img className="login-brand-icon" src="/smart-children-icon.svg" alt="Smart Children icon" />
                <p className="eyebrow">Smart Children</p>
                <h1 id="platform-title">Safety you can check in on.</h1>
                <p>Staff, caretakers, and administrators sign in here to manage attendance, payments, and care details in one secure place.</p>
               
            </section>
            <section className="login-panel" aria-labelledby="login-title">
                <div className="login-intro">
                    <h1 id="login-title">Sign in</h1>
                    <p>Enter your details to continue.</p>
                </div>
                <Login></Login>
            </section>
        </main>
    );
}

export default LoginPage;