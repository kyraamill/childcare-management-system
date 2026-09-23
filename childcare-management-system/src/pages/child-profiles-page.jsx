import { useState } from "react";
import { useNavigate } from "react-router-dom";
import CaretakerNavigationBar from "../components/CaretakerNavigationBar";

const childProfiles = [
	{
		id: "child-001",
		firstName: "Avery",
		lastName: "Johnson",
		dateOfBirth: "2019-03-14",
		group: "Bluebirds",
		medication: "None",
		primaryCaretakerFirstName: "Jane",
		primaryCaretakerLastName: "Doe",
		otherCaretakers: ["David Johnson", "Rachel Lee"],
	},
	{
		id: "child-002",
		firstName: "Jordan",
		lastName: "Williams",
		dateOfBirth: "2018-08-02",
		group: "Bluebirds",
		medication: "Albuterol inhaler as needed",
		primaryCaretakerFirstName: "Tanya",
		primaryCaretakerLastName: "Williams",
		otherCaretakers: ["Jane Doe", "Marcus Williams"],
	},
	{
		id: "child-003",
		firstName: "Sofia",
		lastName: "Martinez",
		dateOfBirth: "2021-11-25",
		group: "Sunflowers",
		medication: "None",
		primaryCaretakerFirstName: "Jane",
		primaryCaretakerLastName: "Doe",
		otherCaretakers: ["Ana Martinez", "Carmen Ruiz"],
	},
];

function ChildProfilesPage() {
	const navigate = useNavigate();
	const [searchTerm, setSearchTerm] = useState("");
	const [selectedChild, setSelectedChild] = useState(null);
	const caretakerName = sessionStorage.getItem("caretakerDisplayName") || "Jane Doe";
	const primaryCaretakerName = caretakerName.trim().toLowerCase();

	const associatedChildren = childProfiles.map((child) => ({
		...child,
		isPrimaryCaretaker: `${child.primaryCaretakerFirstName} ${child.primaryCaretakerLastName}`.toLowerCase() === primaryCaretakerName,
	}));
	const primaryChildren = associatedChildren.filter((child) => child.isPrimaryCaretaker);
	const normalizedSearch = searchTerm.trim().toLowerCase();
	const matchingPrimaryChildren = primaryChildren.filter((child) => {
		const searchableText = `${child.firstName} ${child.lastName} ${child.dateOfBirth}`.toLowerCase();
		return searchableText.includes(normalizedSearch);
	});

	function handleSearchChange(event) {
		setSearchTerm(event.target.value);
		setSelectedChild(null);
	}

	return (
		<main className="staff-page caretaker-page">
			<CaretakerNavigationBar />
			<header className="staff-header">
				<p className="eyebrow">Child profiles</p>
				<h1 className="admin-main-text">Your children</h1>
				<p>View the children associated with your caretaker account. Primary caretaker profiles can be opened for more details.</p>
				<button className="login-button child-profile-request-button" type="button" onClick={() => navigate("/caretaker/child-requests")}>Request a new child profile</button>
			</header>

			<section className="child-profiles-workspace" aria-label="Caretaker child profiles">
				<div className="child-profiles-list-panel">
					<form className="child-profiles-search" onSubmit={(event) => event.preventDefault()}>
						<label htmlFor="caretaker-child-search">Search your primary caretaker profiles</label>
						<input
							id="caretaker-child-search"
							type="search"
							value={searchTerm}
							onChange={handleSearchChange}
							placeholder="First name, last name, or date of birth"
						/>
					</form>

					<p className="user-result-count" aria-live="polite">
						{associatedChildren.length} {associatedChildren.length === 1 ? "child" : "children"} associated with this account
					</p>

					<div className="child-profile-list" role="list" aria-label="Children associated with this account">
						{associatedChildren.map((child) => {
							const isVisibleInSearch = child.isPrimaryCaretaker && matchingPrimaryChildren.some((matchingChild) => matchingChild.id === child.id);
							if (!isVisibleInSearch) return null;

							return (
								<div className={`child-profile-list-item ${selectedChild?.id === child.id ? "selected" : ""}`} key={child.id} role="listitem">
									<button className="child-profile-select" type="button" onClick={() => setSelectedChild(child)}>
										<span className="child-profile-icon child-profile-icon--primary" aria-label="Primary caretaker">★</span>
										<span className="request-list-copy">
											<strong>{child.firstName} {child.lastName}</strong>
											<span>Primary caretaker</span>
										</span>
									</button>
								</div>
							);
						})}

						{associatedChildren.some((child) => !child.isPrimaryCaretaker) && !normalizedSearch && associatedChildren.filter((child) => !child.isPrimaryCaretaker).map((child) => (
							<div className="child-profile-list-item child-profile-list-item--locked" key={child.id} aria-disabled="true">
								<span className="child-profile-icon" aria-label="Not primary caretaker">○</span>
								<span className="request-list-copy">
									<strong>{child.firstName} {child.lastName}</strong>
									<span>Primary caretaker access required</span>
								</span>
							</div>
						))}

						{matchingPrimaryChildren.length === 0 && <p className="empty-queue">No primary caretaker profiles match your search.</p>}
					</div>
				</div>

				<div className="child-profile-details-panel">
					{selectedChild ? (
						<>
							<p className="eyebrow">Child profile</p>
							<h2>{selectedChild.firstName} {selectedChild.lastName}</h2>
							<dl className="request-details">
								<div><dt>First name</dt><dd>{selectedChild.firstName}</dd></div>
								<div><dt>Last name</dt><dd>{selectedChild.lastName}</dd></div>
								<div><dt>Date of birth</dt><dd>{selectedChild.dateOfBirth}</dd></div>
								<div><dt>Group</dt><dd>{selectedChild.group}</dd></div>
								<div><dt>Medication</dt><dd>{selectedChild.medication}</dd></div>
								<div><dt>Primary caretaker&apos;s first name</dt><dd>{selectedChild.primaryCaretakerFirstName}</dd></div>
								<div><dt>Primary caretaker&apos;s last name</dt><dd>{selectedChild.primaryCaretakerLastName}</dd></div>
								<div><dt>Other caretakers</dt><dd>{selectedChild.otherCaretakers.length > 0 ? selectedChild.otherCaretakers.join(", ") : "None listed"}</dd></div>
							</dl>
							<div className="child-profile-actions">
								<button className="approve-button caretaker-payment-record" type="button">View attendance record</button>
								<button className="approve-button caretaker-attendance-record" type="button">View payment records</button>
								<button className="remove-child-request-button" type="button">Remove child</button>
							</div>
						</>
					) : (
						<div className="no-selection">
							<h2>Select a primary caretaker profile</h2>
							<p>Choose a profile marked with the primary caretaker icon to view its details.</p>
						</div>
					)}
				</div>
			</section>
		</main>
	);
}

export default ChildProfilesPage;