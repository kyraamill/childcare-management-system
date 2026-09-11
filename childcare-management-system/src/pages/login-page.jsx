import { Login } from "../components/Login";

function LoginPage() {
    return (
        <main className="login-page">
            <section className="login-platform-panel" aria-labelledby="platform-title">
                <p className="eyebrow">Smart Children</p>
                <h1 id="platform-title">Care, organized.</h1>
                <p>Manage childcare requests, staff access, and family information in one clear, connected platform.</p>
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