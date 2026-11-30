import { useNavigate } from "react-router-dom";
import { CreateAccountMenu } from "../components/CreateAccountMenu";
import CaretakerNavigationBar from "../components/CaretakerNavigationBar";
import LoadState from "../components/LoadState";
import { getSessionUser, fullName } from "../api/session";
import { loadCaretakerChildren } from "../api/records";
import { useApiData } from "../api/useApiData";

function CaretakerPage() {
	const navigate = useNavigate();
	const user = getSessionUser();
	//children whose primary caretaker is the logged-in user
	const { data, isLoading, error } = useApiData(() => loadCaretakerChildren(user), [user?.username]);
	const associatedChildren = (data?.children ?? []).map((child) => ({
		name: fullName(child),
		group: child.group || "Unassigned",
		relationship: "Primary caretaker",
	}));
	const isPrimaryCaretaker = associatedChildren.length > 0;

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
				<button className="administrator-menu-button" type="button" disabled={!isPrimaryCaretaker} onClick={() => navigate("/caretaker/payments")}>
					<span className="caretaker-dashboard-icon" aria-hidden="true">$</span>
					<span>Payments</span>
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
				<LoadState isLoading={isLoading} error={error} what="your children" />
				{!isLoading && !error && associatedChildren.length === 0 && <p className="empty-queue">No children are linked to your account yet.</p>}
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
