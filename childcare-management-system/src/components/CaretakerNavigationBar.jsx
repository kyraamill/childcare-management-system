import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChangePasswordDialog } from "./CreateAccountMenu";
import { logout } from "../api/session";

function CaretakerNavigationBar() {
	const navigate = useNavigate();
	const [showLogoutDialog, setShowLogoutDialog] = useState(false);
	const [showChangePasswordDialog, setShowChangePasswordDialog] = useState(false);
	const [displayName] = useState(() => sessionStorage.getItem("caretakerDisplayName") || "Caretaker account");

	async function handleLogout() {
		await logout();
		navigate("/");
	}

	return (
		<nav className="top-navigation" aria-label="Caretaker navigation">
			<span className="administrator-account-badge">{displayName}</span>
			<button type="button" onClick={() => navigate("/caretaker")}>Home</button>
			<button type="button" onClick={() => navigate("/caretaker/children-profiles")}>Children Profiles</button>
			<button type="button" onClick={() => navigate("/caretaker/attendance")}>Attendance</button>
			<button type="button" onClick={() => navigate("/caretaker/payments")}>Payments</button>
			<button type="button" onClick={() => navigate("/caretaker/child-requests")}>Request Child Profile</button>
			<button type="button" onClick={() => setShowChangePasswordDialog(true)}>Change Password</button>
			<button type="button" onClick={() => setShowLogoutDialog(true)}>Logout</button>
			{showChangePasswordDialog && <ChangePasswordDialog show={showChangePasswordDialog} onClose={() => setShowChangePasswordDialog(false)} />}
			{showLogoutDialog && (
				<div className="logout-dialog-backdrop">
					<section className="logout-dialog" role="dialog" aria-modal="true" aria-labelledby="caretaker-logout-dialog-title">
						<button className="logout-dialog-close" type="button" aria-label="Close logout dialog" onClick={() => setShowLogoutDialog(false)}>X</button>
						<p className="eyebrow">Sign out</p>
						<h2 id="caretaker-logout-dialog-title">Log out of Smart Children?</h2>
						<p>Your current session will end, and you will return to the sign-in page.</p>
						<div className="logout-dialog-actions">
							<button className="cancel-button" type="button" onClick={() => setShowLogoutDialog(false)}>Cancel</button>
							<button className="login-button" type="button" onClick={handleLogout}>Log out</button>
						</div>
					</section>
				</div>
			)}
		</nav>
	);
}

export default CaretakerNavigationBar;
