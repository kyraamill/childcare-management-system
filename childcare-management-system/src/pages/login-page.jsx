import { Login } from "../components/Login";

function LoginPage() {
    return (
        <main className="login-page">
            <section className="login-platform-panel" aria-labelledby="platform-title">
                <img className="login-brand-icon" src="/smart-children-icon.svg" alt="Smart Children icon" />
                <p className="eyebrow">Smart Children</p>
                <h1 id="platform-title">Safety you can check in on.</h1>
                <p>Staff, caretakers, and administrators sign in here to manage attendance, payments, and care details in one secure place.</p>
                <p><b>Admin Logins</b> </p>
            <p> Username: Admin12 | Password: Admin1234 </p>
            <p>--------------------</p>
            <p><b>Staff Logins</b></p>

            <p>Username: Staff12 | Password: Staff1234</p>
        

            <p>Username: JohnD03 | Password: Staff1234</p>
            <p>--------------------</p>
            <p><b>Caretaker Logins</b></p>

            <p>Username: JaneD03 | Password: Care1234</p>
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