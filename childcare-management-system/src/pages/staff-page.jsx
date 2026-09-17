import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { CreateAccountMenu } from "../components/CreateAccountMenu";
import StaffNavigationBar from "../components/StaffNavigationBar";
import searchIcon from "../assets/Magnifying_glass_icon.svg.webp";

function StaffPage() {
	const navigate = useNavigate();
	const [showLogoutDialog, setShowLogoutDialog] = useState(false);
	const pendingAdmittanceRequests = 2;
	const pendingRemovalRequests = 2;

	return (
		<main className="staff-page">
			<StaffNavigationBar />
			<header className="staff-header">
				<p className="eyebrow">Smart Children</p>
				<h1 className="admin-main-text">Staff dashboard</h1>
				<p>Review requests, manage attendance, and keep each child’s care information organized.</p>
			</header>

			<nav className="administrator-menu" aria-label="Staff dashboard options">
				<button className="administrator-menu-button" type="button" onClick={() => navigate("/staff/admittance-review")}>
					<span className="staff-review-icon staff-review-icon--admit" aria-hidden="true">+</span>
					<span className="administrator-request-count" aria-label={`${pendingAdmittanceRequests} requests awaiting review`}>
						{pendingAdmittanceRequests}
					</span>
					<span>Review Admittance Requests</span>
				</button>
				<button className="administrator-menu-button" type="button" onClick={() => navigate("/staff/remove-requests")}>
					<span className="staff-review-icon staff-review-icon--remove" aria-hidden="true">-</span>
					<span className="administrator-request-count" aria-label={`${pendingRemovalRequests} requests awaiting review`}>
						{pendingRemovalRequests}
					</span>
					<span>Review Child Removal Requests</span>
				</button>
				<button className="administrator-menu-button" type="button" onClick={() => navigate("/staff/attendance")}>
					<span>View Attendance</span>
				</button>
				<button className="administrator-menu-button" type="button" onClick={() => navigate("/staff/children")}>
					<img className="search-icon" src={searchIcon} alt="" aria-hidden="true" />
					<span>View / Search Children</span>
				</button>
				<button className="administrator-menu-button" type="button" onClick={() => navigate("/staff/payments")}>
					<span>Manage Payments</span>
				</button>
				<button className="administrator-menu-button" type="button" onClick={() => setShowLogoutDialog(true)}>
					<span>Log out</span>
				</button>
			</nav>
			<CreateAccountMenu showCreateAccount={false} showChangePassword />

			{showLogoutDialog && (
				<div className="logout-dialog-backdrop">
					<section className="logout-dialog" role="dialog" aria-modal="true" aria-labelledby="staff-dashboard-logout-dialog-title">
						<button className="logout-dialog-close" type="button" aria-label="Close logout dialog" onClick={() => setShowLogoutDialog(false)}>X</button>
						<p className="eyebrow">Sign out</p>
						<h2 id="staff-dashboard-logout-dialog-title">Log out of Smart Children?</h2>
						<p>Your current session will end, and you will return to the sign-in page.</p>
						<div className="logout-dialog-actions">
							<button className="cancel-button" type="button" onClick={() => setShowLogoutDialog(false)}>Cancel</button>
							<button className="login-button" type="button" onClick={() => navigate("/")}>Log out</button>
						</div>
					</section>
				</div>
			)}
		</main>
	);
}

export default StaffPage;