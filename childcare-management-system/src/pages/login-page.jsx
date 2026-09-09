import { Login } from "../components/Login";

function LoginPage() {
    return (
        <main className="login-page">
            <section className="login-panel" aria-labelledby="login-title">
                <div className="login-intro">
                    <p className="eyebrow">Smart Children</p>
                    <h1 id="login-title">Welcome back</h1>
                    <p>Please sign in below.</p>
                </div>
                <Login></Login>
            </section>
        </main>
    );
}

export default LoginPage;