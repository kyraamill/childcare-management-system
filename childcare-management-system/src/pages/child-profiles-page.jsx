import { useEffect, useState } from "react";
import { usStateAbbreviations } from "../data/us-states";
import { useNavigate, useSearchParams } from "react-router-dom";
import CaretakerNavigationBar from "../components/CaretakerNavigationBar";

const childProfiles = [
	{
		id: "child-001",
		firstName: "Avery",
		lastName: "Johnson",
		dateOfBirth: "2019-03-14",
		group: "Bluebirds",
		medications: [{
			id: "allergy-example",
			name: "Example allergy medication",
			directions: "Follow clinician-provided instructions",
			dosage: "As prescribed",
			notes: "Sample information—replace with the child's verified details",
		}],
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
		medications: [{
			id: "albuterol",
			name: "Albuterol inhaler",
			directions: "Use as directed by the clinician",
			dosage: "As prescribed",
			notes: "Sample information—replace with the child's verified details",
		}],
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
		medications: [{
			id: "daily-example",
			name: "Example daily medication",
			directions: "Follow clinician-provided instructions",
			dosage: "As prescribed",
			notes: "Sample information—replace with the child's verified details",
		}],
		primaryCaretakerFirstName: "Jane",
		primaryCaretakerLastName: "Doe",
		otherCaretakers: ["Ana Martinez", "Carmen Ruiz"],
	},
];

const caretakerDirectory = {
	"David Johnson": {
		firstName: "David",
		lastName: "Johnson",
		email: "david.johnson@example.com",
		phone: "(217) 555-0127",
		mailingAddress: "631 Oak Street, Springfield, IL 62703",
	},
	"Rachel Lee": {
		firstName: "Rachel",
		lastName: "Lee",
		email: "rachel.lee@example.com",
		phone: "(217) 555-0138",
		mailingAddress: "904 Cedar Avenue, Springfield, IL 62704",
	},
	"Jane Doe": {
		firstName: "Jane",
		lastName: "Doe",
		email: "jane.doe@example.com",
		phone: "(217) 555-0109",
		mailingAddress: "1428 Maple Street, Springfield, IL 62704",
	},
	"Marcus Williams": {
		firstName: "Marcus",
		lastName: "Williams",
		email: "marcus.williams@example.com",
		phone: "(217) 555-0188",
		mailingAddress: "815 Oak Avenue, Springfield, IL 62703",
	},
	"Ana Martinez": {
		firstName: "Ana",
		lastName: "Martinez",
		email: "ana.martinez@example.com",
		phone: "(217) 555-0152",
		mailingAddress: "2309 Pine Road, Springfield, IL 62704",
	},
	"Carmen Ruiz": {
		firstName: "Carmen",
		lastName: "Ruiz",
		email: "carmen.ruiz@example.com",
		phone: "(217) 555-0171",
		mailingAddress: "417 Willow Lane, Springfield, IL 62702",
	},
};

function ChildProfilesPage() {
	const navigate = useNavigate();
	const [searchParams] = useSearchParams();
	const [profiles, setProfiles] = useState(childProfiles);
	const [searchTerm, setSearchTerm] = useState("");
	const [selectedChild, setSelectedChild] = useState(null);
	const [isEditingCaretakers, setIsEditingCaretakers] = useState(false);
	const [caretakerForm, setCaretakerForm] = useState({ firstName: "", lastName: "", phone: "", email: "", mailingAddress: "", state: "", zip: "" });
	const [caretakerDetails, setCaretakerDetails] = useState(caretakerDirectory);
	const [pendingCaretakerChange, setPendingCaretakerChange] = useState(null);
	const [removalReason, setRemovalReason] = useState("");
	const [removalRequestStep, setRemovalRequestStep] = useState(null);
	const [selectedCaretaker, setSelectedCaretaker] = useState(null);
	const caretakerName = sessionStorage.getItem("caretakerDisplayName") || "Jane Doe";
	const primaryCaretakerName = caretakerName.trim().toLowerCase();

	const associatedChildren = profiles.map((child) => ({
		...child,
		isPrimaryCaretaker: `${child.primaryCaretakerFirstName} ${child.primaryCaretakerLastName}`.toLowerCase() === primaryCaretakerName,
	}));
	const primaryChildren = associatedChildren.filter((child) => child.isPrimaryCaretaker);
	const normalizedSearch = searchTerm.trim().toLowerCase();
	const matchingPrimaryChildren = primaryChildren.filter((child) => {
		const searchableText = `${child.firstName} ${child.lastName} ${child.dateOfBirth}`.toLowerCase();
		return searchableText.includes(normalizedSearch);
	});
	const requestedChildName = searchParams.get("child");

	useEffect(() => {
		if (!requestedChildName) return;
		const requestedChild = associatedChildren.find((child) => `${child.firstName} ${child.lastName}` === requestedChildName);
		if (requestedChild?.isPrimaryCaretaker) setSelectedChild(requestedChild);
	}, [requestedChildName]);

	function handleSearchChange(event) {
		setSearchTerm(event.target.value);
		setSelectedChild(null);
	}

	function updateCaretakers(nextCaretakers) {
		setProfiles((currentProfiles) => currentProfiles.map((child) => (
			child.id === selectedChild.id ? { ...child, otherCaretakers: nextCaretakers } : child
		)));
		setSelectedChild((currentChild) => ({ ...currentChild, otherCaretakers: nextCaretakers }));
	}

	function handleRemoveCaretaker(caretaker) {
		setPendingCaretakerChange({ action: "remove", caretaker });
	}

	function handleAddCaretaker(event) {
		event.preventDefault();
		const details = Object.fromEntries(Object.entries(caretakerForm).map(([key, value]) => [key, value.trim()]));
		if (Object.values(details).some((value) => !value)) return;
		const caretaker = `${details.firstName} ${details.lastName}`;
		if (selectedChild.otherCaretakers.includes(caretaker) || caretaker.toLowerCase() === caretakerName.trim().toLowerCase()) return;
		setPendingCaretakerChange({ action: "add", caretaker, details });
	}

	function confirmCaretakerChange() {
		const { action, caretaker } = pendingCaretakerChange;
		const nextCaretakers = action === "add"
			? [...selectedChild.otherCaretakers, caretaker]
			: selectedChild.otherCaretakers.filter((name) => name !== caretaker);
		updateCaretakers(nextCaretakers);
		if (action === "add") setCaretakerDetails((currentDetails) => ({ ...currentDetails, [caretaker]: pendingCaretakerChange.details }));
		setPendingCaretakerChange(null);
		setCaretakerForm({ firstName: "", lastName: "", phone: "", email: "", mailingAddress: "", state: "", zip: "" });
	}

	function handleCaretakerFieldChange(event) {
		const { name, value } = event.target;
		setCaretakerForm((currentForm) => ({ ...currentForm, [name]: value }));
	}

	function openRemovalRequest() {
		setRemovalReason("");
		setRemovalRequestStep("reason");
	}

	function reviewRemovalRequest(event) {
		event.preventDefault();
		if (!removalReason.trim()) return;
		setRemovalRequestStep("confirm");
	}

	function submitRemovalRequest() {
		setRemovalRequestStep("submitted");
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
								<div><dt>Primary caretaker&apos;s first name</dt><dd>{selectedChild.primaryCaretakerFirstName}</dd></div>
								<div><dt>Primary caretaker&apos;s last name</dt><dd>{selectedChild.primaryCaretakerLastName}</dd></div>
								<div>
									<dt>Other caretakers</dt>
									<dd className="caretaker-link-list">
										{selectedChild.otherCaretakers.length > 0 ? selectedChild.otherCaretakers.map((caretaker) => (
											<button className="caretaker-profile-link" type="button" key={caretaker} onClick={() => setSelectedCaretaker(caretaker)}>{caretaker}</button>
										)) : "None listed"}
									</dd>
								</div>
							</dl>
							<section className="child-medications" aria-labelledby="child-medications-title">
								<div className="child-medications-heading">
									<h3 id="child-medications-title">Medications</h3>
									<span className="child-medications-count">{selectedChild.medications.length}</span>
								</div>
								{selectedChild.medications.length > 0 ? (
									<ul className="child-medication-list">
										{selectedChild.medications.map((medication) => (
											<li className="child-medication-card" key={medication.id}>
												<div className="child-medication-header">
													<span className="child-medication-icon" aria-hidden="true">℞</span>
													<strong className="child-medication-name">{medication.name}</strong>
												</div>
												<dl className="child-medication-details">
													<div className="child-medication-row">
														<dt>Dosage</dt>
														<dd>{medication.dosage}</dd>
													</div>
													<div className="child-medication-row">
														<dt>Directions</dt>
														<dd>{medication.directions}</dd>
													</div>
													<div className="child-medication-row">
														<dt>Notes</dt>
														<dd className={medication.notes ? "" : "child-medication-empty"}>{medication.notes || "None"}</dd>
													</div>
												</dl>
											</li>
										))}
									</ul>
								) : <p className="child-medications-none">No medications listed.</p>}
							</section>
							<div className="child-profile-actions">
								<div className="child-profile-action-group">
									<h3 className="child-profile-action-title">Records</h3>
									<div className="child-profile-record-buttons">
										<button className="child-profile-record-button" type="button" onClick={() => navigate(`/caretaker/attendance?child=${encodeURIComponent(`${selectedChild.firstName} ${selectedChild.lastName}`)}`)}>
											<span className="child-profile-record-icon" aria-hidden="true">📅</span>
											<span>Attendance record</span>
											<span className="child-profile-record-arrow" aria-hidden="true">→</span>
										</button>
										<button className="child-profile-record-button" type="button" onClick={() => navigate(`/caretaker/payments?child=${encodeURIComponent(`${selectedChild.firstName} ${selectedChild.lastName}`)}`)}>
											<span className="child-profile-record-icon" aria-hidden="true">💳</span>
											<span>Payment records</span>
											<span className="child-profile-record-arrow" aria-hidden="true">→</span>
										</button>
									</div>
								</div>
								<div className="child-profile-manage-row">
									<button className="approve-button child-profile-edit-button" type="button" onClick={() => setIsEditingCaretakers(true)}>Edit caretakers</button>
									<button className="remove-child-request-button" type="button" onClick={openRemovalRequest}>Remove child</button>
								</div>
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
			{isEditingCaretakers && selectedChild && (
				<div className="decision-dialog-backdrop">
					<section className="decision-dialog caretaker-editor" role="dialog" aria-modal="true" aria-labelledby="edit-caretakers-title">
						<button className="decision-dialog-close" type="button" aria-label="Close edit caretakers dialog" onClick={() => setIsEditingCaretakers(false)}>X</button>
						{pendingCaretakerChange ? (
							<>
								<p className="eyebrow">Confirm caretaker change</p>
								<h2 id="edit-caretakers-title">{pendingCaretakerChange.action === "add" ? "Add caretaker?" : "Remove caretaker?"}</h2>
								<p>{pendingCaretakerChange.action === "add" ? "Add" : "Remove"} <strong>{pendingCaretakerChange.caretaker}</strong> {pendingCaretakerChange.action === "add" ? "as an authorized caretaker" : "from the authorized caretakers"} for {selectedChild.firstName}?</p>
								<div className="decision-dialog-actions">
									<button className="cancel-button" type="button" onClick={() => setPendingCaretakerChange(null)}>Cancel</button>
									<button className="approve-button" type="button" onClick={confirmCaretakerChange}>Confirm {pendingCaretakerChange.action === "add" ? "addition" : "removal"}</button>
								</div>
							</>
						) : (
							<>
								<p className="eyebrow">Caretaker access</p>
								<h2 id="edit-caretakers-title">Edit caretakers for {selectedChild.firstName}</h2>
								<p>You are the primary caretaker and can manage who is authorized for this child.</p>
								<ul className="caretaker-editor-list">
									<li><strong>{selectedChild.primaryCaretakerFirstName} {selectedChild.primaryCaretakerLastName}</strong><span>Primary caretaker</span></li>
									{selectedChild.otherCaretakers.map((caretaker) => (
										<li key={caretaker}><span>{caretaker}</span><button className="remove-caretaker-button" type="button" onClick={() => handleRemoveCaretaker(caretaker)}>Remove</button></li>
									))}
								</ul>
								<form className="caretaker-editor-add" onSubmit={handleAddCaretaker}>
									<label htmlFor="caretaker-first-name">Add a caretaker</label>
									<div className="caretaker-form-fields">
										<input id="caretaker-first-name" name="firstName" type="text" placeholder="First name" value={caretakerForm.firstName} onChange={handleCaretakerFieldChange} required />
										<input id="caretaker-last-name" name="lastName" type="text" placeholder="Last name" value={caretakerForm.lastName} onChange={handleCaretakerFieldChange} required />
										<input id="caretaker-phone" name="phone" type="tel" placeholder="Phone number" value={caretakerForm.phone} onChange={handleCaretakerFieldChange} required />
										<input id="caretaker-email" name="email" type="email" placeholder="Email address" value={caretakerForm.email} onChange={handleCaretakerFieldChange} required />
										<input id="caretaker-address" className="caretaker-form-field-wide" name="mailingAddress" type="text" placeholder="Street address" value={caretakerForm.mailingAddress} onChange={handleCaretakerFieldChange} required />
										<select id="caretaker-state" name="state" value={caretakerForm.state} onChange={handleCaretakerFieldChange} required>
											<option value="">Select state</option>
											{usStateAbbreviations.map((state) => <option key={state} value={state}>{state}</option>)}
										</select>
										<input id="caretaker-zip" name="zip" type="text" inputMode="numeric" placeholder="ZIP code" value={caretakerForm.zip} onChange={handleCaretakerFieldChange} required />
										<button className="approve-button" type="submit">Add caretaker</button>
									</div>
								</form>
								<button className="cancel-button" type="button" onClick={() => setIsEditingCaretakers(false)}>Done</button>
							</>
						)}
					</section>
				</div>
			)}
			{removalRequestStep && selectedChild && (
				<div className="decision-dialog-backdrop">
					<section className="decision-dialog removal-request-dialog" role="dialog" aria-modal="true" aria-labelledby="removal-request-title">
						<button className="decision-dialog-close" type="button" aria-label="Close child removal request" onClick={() => setRemovalRequestStep(null)}>X</button>
						{removalRequestStep === "reason" && (
							<>
								<p className="eyebrow">Child profile request</p>
								<h2 id="removal-request-title">Why should {selectedChild.firstName} {selectedChild.lastName}&apos;s profile be removed?</h2>
								<form className="removal-request-form" onSubmit={reviewRemovalRequest}>
									<label htmlFor="removal-reason">Reason for removal</label>
									<textarea id="removal-reason" value={removalReason} onChange={(event) => setRemovalReason(event.target.value)} placeholder="Enter the reason for this request" required />
									<div className="decision-dialog-actions">
										<button className="cancel-button" type="button" onClick={() => setRemovalRequestStep(null)}>Cancel</button>
										<button className="approve-button" type="submit">Continue</button>
									</div>
								</form>
							</>
						)}
						{removalRequestStep === "confirm" && (
							<>
								<p className="eyebrow">Confirm removal request</p>
								<h2 id="removal-request-title">Send this removal request?</h2>
								<p>Send a request to remove <strong>{selectedChild.firstName} {selectedChild.lastName}</strong> from your child profiles?</p>
								<div className="removal-reason-summary"><strong>Reason</strong><span>{removalReason}</span></div>
								<div className="decision-dialog-actions">
									<button className="cancel-button" type="button" onClick={() => setRemovalRequestStep("reason")}>Back</button>
									<button className="approve-button" type="button" onClick={submitRemovalRequest}>Send request</button>
								</div>
							</>
						)}
						{removalRequestStep === "submitted" && (
							<>
								<p className="eyebrow">Request sent</p>
								<h2 id="removal-request-title">Child removal request submitted</h2>
								<p>Staff will review your request to remove {selectedChild.firstName} {selectedChild.lastName}.</p>
								<button className="approve-button removal-request-done" type="button" onClick={() => setRemovalRequestStep(null)}>Done</button>
							</>
						)}
					</section>
				</div>
			)}
			{selectedCaretaker && (
				<div className="decision-dialog-backdrop">
					<section className="decision-dialog caretaker-details-dialog" role="dialog" aria-modal="true" aria-labelledby="caretaker-details-title">
						<button className="decision-dialog-close" type="button" aria-label="Close caretaker details" onClick={() => setSelectedCaretaker(null)}>X</button>
						<p className="eyebrow">Caretaker details</p>
						<h2 id="caretaker-details-title">{selectedCaretaker}</h2>
						<dl className="request-details">
							<div><dt>First name</dt><dd>{caretakerDetails[selectedCaretaker]?.firstName || selectedCaretaker.split(" ")[0]}</dd></div>
							<div><dt>Last name</dt><dd>{caretakerDetails[selectedCaretaker]?.lastName || selectedCaretaker.split(" ").slice(1).join(" ")}</dd></div>
							<div><dt>Email address</dt><dd>{caretakerDetails[selectedCaretaker]?.email || "Not available"}</dd></div>
							<div><dt>Phone number</dt><dd>{caretakerDetails[selectedCaretaker]?.phone || "Not available"}</dd></div>
							<div><dt>Street address</dt><dd>{caretakerDetails[selectedCaretaker]?.mailingAddress || "Not available"}</dd></div>
						</dl>
					</section>
				</div>
			)}
		</main>
	);
}

export default ChildProfilesPage;