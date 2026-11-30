import { useState } from "react";
import { useNavigate } from "react-router-dom";
import searchIcon from "../assets/Magnifying_glass_icon.svg.webp";
import { ChangePasswordDialog } from "./CreateAccountMenu";
import { logout } from "../api/session";

function StaffNavigationBar() {
	const navigate = useNavigate();
	const [showLogoutDialog, setShowLogoutDialog] = useState(false);
	const [showChangePasswordDialog, setShowChangePasswordDialog] = useState(false);
	const [staffDisplayName] = useState(() => sessionStorage.getItem("staffDisplayName"));

	async function handleLogout() {
		await logout();
		navigate("/");
	}

	return (
		<nav className="top-navigation" aria-label="Staff navigation">
			<span className="administrator-account-badge">{staffDisplayName}</span>
			<button type="button" onClick={() => navigate("/staff")}>Home</button>
			<button type="button" onClick={() => navigate("/staff/admittance-review")}><span className="staff-review-icon staff-review-icon--admit" aria-hidden="true">+</span>Admittance review</button>
			<button type="button" onClick={() => navigate("/staff/remove-requests")}><span className="staff-review-icon staff-review-icon--remove" aria-hidden="true">-</span>Removal Review</button>
			<button type="button" onClick={() => navigate("/staff/children")}><img className="search-icon" src={searchIcon} alt="" aria-hidden="true"/>Profiles</button>
			<button type="button" onClick={() => navigate("/staff/attendance")}>Attendance and Pickup</button>
			<button type="button" onClick={() => navigate("/staff/payments")}>Payments</button>
			<button type="button" onClick={() => setShowChangePasswordDialog(true)}>Change Password</button>
			<button type="button" onClick={() => setShowLogoutDialog(true)}>Logout</button>
			{showChangePasswordDialog && <ChangePasswordDialog show={showChangePasswordDialog} onClose={() => setShowChangePasswordDialog(false)} />}
			{showLogoutDialog && (
				<div className="logout-dialog-backdrop">
					<section className="logout-dialog" role="dialog" aria-modal="true" aria-labelledby="staff-logout-dialog-title">
						<button className="logout-dialog-close" type="button" aria-label="Close logout dialog" onClick={() => setShowLogoutDialog(false)}>X</button>
						<p className="eyebrow">Sign out</p>
						<h2 id="staff-logout-dialog-title">Log out of Smart Children?</h2>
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

export default StaffNavigationBar;