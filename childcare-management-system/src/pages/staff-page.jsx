import { useNavigate } from "react-router-dom";
import StaffNavigationBar from "../components/StaffNavigationBar";
import searchIcon from "../assets/Magnifying_glass_icon.svg.webp";

function StaffPage() {
	const navigate = useNavigate();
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
			</nav>
		</main>
	);
}

export default StaffPage;