import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChangePasswordDialog } from "./CreateAccountMenu";
import { logout } from "../api/session";

function NavigationBar() {
	const navigate = useNavigate();
	const [showLogoutDialog, setShowLogoutDialog] = useState(false);
	const [showChangePasswordDialog, setShowChangePasswordDialog] = useState(false);

	async function handleLogout() {
		await logout();
		navigate("/");
	}

	return (
		<nav className="top-navigation" aria-label="Main navigation">
			<span className="administrator-account-badge">Administrator account</span>
			<button type="button" onClick={() => navigate("/administrator")}>Home</button>
			<button type="button" onClick={() => navigate("/add-requests")}>Add</button>
			<button type="button" onClick={() => navigate("/delete-requests")}>Remove</button>
			<button type="button" onClick={() => navigate("/user-search")}>View</button>
			<button type="button" onClick={() => setShowChangePasswordDialog(true)}>Change Password</button>
			<button type="button" onClick={() => setShowLogoutDialog(true)}>Logout</button>
			{showChangePasswordDialog && <ChangePasswordDialog show={showChangePasswordDialog} onClose={() => setShowChangePasswordDialog(false)} />}
			{showLogoutDialog && (
				<div className="logout-dialog-backdrop">
					<section className="logout-dialog" role="dialog" aria-modal="true" aria-labelledby="logout-dialog-title">
						<button className="logout-dialog-close" type="button" aria-label="Close logout dialog" onClick={() => setShowLogoutDialog(false)}>X</button>
						<p className="eyebrow">Sign out</p>
						<h2 id="logout-dialog-title">Log out of Smart Children?</h2>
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

export default NavigationBar;