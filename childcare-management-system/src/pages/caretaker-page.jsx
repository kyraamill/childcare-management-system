import { useNavigate } from "react-router-dom";
import { CreateAccountMenu } from "../components/CreateAccountMenu";
import CaretakerNavigationBar from "../components/CaretakerNavigationBar";

const associatedChildren = [
	{ name: "Avery Johnson", group: "Bluebirds", relationship: "Primary caretaker", primaryCaretaker: "Jane Doe" },
	{ name: "Jordan Williams", group: "Bluebirds", relationship: "Authorized caretaker", primaryCaretaker: "Tanya Williams" },
	{ name: "Sofia Martinez", group: "Sunflowers", relationship: "Primary caretaker", primaryCaretaker: "Jane Doe" },
];

function CaretakerPage() {
	const navigate = useNavigate();
	const caretakerName = sessionStorage.getItem("caretakerDisplayName") || "Jane Doe";
	const isPrimaryCaretaker = associatedChildren.some((child) => (
		child.primaryCaretaker.toLowerCase() === caretakerName.trim().toLowerCase()
	));

	function openChildProfile(childName) {
		navigate(`/caretaker/children-profiles?child=${encodeURIComponent(childName)}`);
	}

	return (
		<main className="staff-page caretaker-page">
			<CaretakerNavigationBar />
			<header className="staff-header">
				<p className="eyebrow">Smart Children</p>
				<h1 className="admin-main-text">Caretaker dashboard</h1>
				<p>Manage child profiles, requests, attendance, payments, and your account.</p>
			</header>

			<nav className="administrator-menu caretaker-dashboard-menu" aria-label="Caretaker dashboard options">
				<button className="administrator-menu-button" type="button" onClick={() => navigate("/caretaker/children-profiles")}>
					<span className="caretaker-dashboard-icon caretaker-dashboard-icon--profile" aria-hidden="true" />
					<span>Children Profiles</span>
				</button>
				<button className="administrator-menu-button" type="button" onClick={() => navigate("/caretaker/child-requests")}>
					<span className="caretaker-dashboard-icon caretaker-dashboard-icon--request" aria-hidden="true" />
					<span>Request a Child Profile</span>
				</button>
				<button className="administrator-menu-button" type="button" disabled={!isPrimaryCaretaker} onClick={() => navigate("/caretaker/payments?mode=make")}>
					<span className="caretaker-dashboard-icon" aria-hidden="true">$</span>
					<span>Make a Payment</span>
				</button>
				<button className="administrator-menu-button" type="button" disabled={!isPrimaryCaretaker} onClick={() => navigate("/caretaker/payments")}>
					<span className="caretaker-dashboard-icon" aria-hidden="true">$</span>
					<span>View Payment Records</span>
				</button>
				<button className="administrator-menu-button" type="button" disabled={!isPrimaryCaretaker} onClick={() => navigate("/caretaker/attendance")}>
					<span className="caretaker-dashboard-icon caretaker-dashboard-icon--attendance" aria-hidden="true" />
					<span>View Attendance</span>
				</button>
			</nav>

			<CreateAccountMenu showCreateAccount={false} showChangePassword />

			<section className="caretaker-associated-section" aria-labelledby="associated-children-title">
				<div className="staff-panel-heading">
					<div>
						<p className="eyebrow">Your account</p>
						<h2 id="associated-children-title">Children currently associated</h2>
					</div>
					<span className="queue-count">{associatedChildren.length}</span>
				</div>
				<div className="caretaker-associated-grid">
					{associatedChildren.map((child) => (
						<button className={`caretaker-associated-card ${child.relationship === "Authorized caretaker" ? "caretaker-associated-card--restricted" : ""}`} type="button" key={child.name} disabled={child.relationship === "Authorized caretaker"} onClick={() => openChildProfile(child.name)}>
							<span className="caretaker-associated-card-heading">
								<strong>{child.name}</strong>
								<span aria-hidden="true">{child.relationship === "Authorized caretaker" ? "Profile restricted" : "View profile"}</span>
							</span>
							<span><b>Group</b>{child.group}</span>
							<span><b>Relationship</b>{child.relationship}</span>
						</button>
					))}
				</div>
			</section>
		</main>
	);
}

export default CaretakerPage;
