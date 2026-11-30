import { useState } from "react";
import { useNavigate } from "react-router-dom";
import CaretakerNavigationBar from "../components/CaretakerNavigationBar";
import MedicationList from "../components/MedicationList";
import { api } from "../api";
import { getSessionUser } from "../api/session";
import { serializeMedications } from "../api/records";
import { getGroupForChild } from "../data/child-groups";

function ChildRequestsPage() {
	const navigate = useNavigate();
	const user = getSessionUser();
	const caretakerName = user?.displayName ?? "Not logged in";
	const [submitted, setSubmitted] = useState(false);
	const [showConfirmation, setShowConfirmation] = useState(false);
	const [medications, setMedications] = useState([]);
	const [child, setChild] = useState({ firstName: "", lastName: "", dateOfBirth: "" });
	const [submitError, setSubmitError] = useState("");

	function updateChildField(event) {
		const { name, value } = event.target;
		setChild((current) => ({ ...current, [name]: value }));
	}

	function addMedication() {
		setMedications((current) => [...current, { id: crypto.randomUUID(), name: "", dosage: "", directions: "", notes: "" }]);
	}

	function updateMedication(id, field, value) {
		setMedications((current) => current.map((medication) => (medication.id === id ? { ...medication, [field]: value } : medication)));
	}

	function removeMedication(id) {
		setMedications((current) => current.filter((medication) => medication.id !== id));
	}

	function handleSubmit(event) {
		event.preventDefault();
		setSubmitError("");
		setShowConfirmation(true);
	}

	//adds an "Add" request to the queue for staff to review; the logged-in caretaker is the primary caretaker
	async function confirmRequest() {
		if (!user?.firstName) {
			setSubmitError("Log in as a caretaker to request a child profile.");
			setShowConfirmation(false);
			return;
		}
		try {
			await api.childRequests.submit({
				firstName: child.firstName.trim(),
				lastName: child.lastName.trim(),
				dateOfBirth: child.dateOfBirth,
				primaryCaretakerFirstName: user.firstName,
				primaryCaretakerLastName: user.lastName,
				medicationInfo: serializeMedications(medications),
				group: getGroupForChild(child.dateOfBirth),
				requestType: "Add",
			});
		} catch (error) {
			setSubmitError(error.message.includes("Duplicate")
				? `A request for ${child.firstName.trim()} ${child.lastName.trim()} is already waiting for staff review.`
				: error.message);
			setShowConfirmation(false);
			return;
		}
		setShowConfirmation(false);
		setSubmitted(true);
	}

	return (
		<main className="staff-page caretaker-page">
			<CaretakerNavigationBar />
			<header className="staff-header">
				<p className="eyebrow">Child profiles</p>
				<h1 className="admin-main-text">Request a child profile</h1>
				<p>Send the child&apos;s information to staff for profile review.</p>
			</header>

			<section className="caretaker-request-panel" aria-label="Request a child profile">
				{submitted ? (
					<div className="request-success" role="status">
						<p className="eyebrow">Request sent</p>
						<h2>Child profile request submitted</h2>
						<p>Staff will review the information and contact you if they need anything else.</p>
						<button className="login-button" type="button" onClick={() => navigate("/caretaker/children-profiles")}>Back to child profiles</button>
					</div>
				) : (
					<form className="staff-action-form" onSubmit={handleSubmit}>
						<div className="child-request-intro">
							<p className="eyebrow">New profile details</p>
							<p>Provide the child&apos;s information below. Staff will complete the profile after reviewing your request.</p>
						</div>
						<div className="staff-form-grid">
							<label className="staff-form-field">
								<span>Child first name</span>
								<input name="firstName" type="text" value={child.firstName} onChange={updateChildField} maxLength={50} required />
							</label>
							<label className="staff-form-field">
								<span>Child last name</span>
								<input name="lastName" type="text" value={child.lastName} onChange={updateChildField} maxLength={50} required />
							</label>
							<label className="staff-form-field full-width">
								<span>Date of birth</span>
								<input name="dateOfBirth" type="date" value={child.dateOfBirth} onChange={updateChildField} max={new Date().toISOString().slice(0, 10)} required />
							</label>
							<fieldset className="medication-editor full-width">
								<legend className="child-medications-heading">
									<span className="medication-editor-title">Medications</span>
									<span className="child-medications-count">{medications.length}</span>
								</legend>
								{medications.length === 0 && (
									<p className="child-medications-none">No medications added. Leave this empty if the child does not take any medication.</p>
								)}
								<ul className="child-medication-list">
									{medications.map((medication, index) => (
										<li className="child-medication-card" key={medication.id}>
											<div className="child-medication-header">
												<span className="child-medication-icon" aria-hidden="true">℞</span>
												<strong className="child-medication-name">{medication.name.trim() || `Medication ${index + 1}`}</strong>
												<button className="medication-editor-remove" type="button" onClick={() => removeMedication(medication.id)} aria-label={`Remove medication ${index + 1}`}>Remove</button>
											</div>
											<div className="medication-editor-fields">
												<label className="staff-form-field full-width">
													<span>Medication name</span>
													<input type="text" value={medication.name} onChange={(event) => updateMedication(medication.id, "name", event.target.value)} placeholder="e.g. Albuterol inhaler" maxLength={50} required />
												</label>
												<label className="staff-form-field">
													<span>Dosage</span>
													<input type="text" value={medication.dosage} onChange={(event) => updateMedication(medication.id, "dosage", event.target.value)} placeholder="e.g. 2 puffs" required />
												</label>
												<label className="staff-form-field">
													<span>Directions</span>
													<input type="text" value={medication.directions} onChange={(event) => updateMedication(medication.id, "directions", event.target.value)} placeholder="e.g. As needed for wheezing" required />
												</label>
												<label className="staff-form-field full-width">
													<span>Notes (optional)</span>
													<textarea value={medication.notes} onChange={(event) => updateMedication(medication.id, "notes", event.target.value)} placeholder="Allergies, storage instructions, or anything staff should know" />
												</label>
											</div>
										</li>
									))}
								</ul>
								<button className="medication-editor-add" type="button" onClick={addMedication}>+ Add medication</button>
							</fieldset>
							<div className="staff-form-field full-width">
								<span>Primary caretaker</span>
								<div className="locked-caretaker-field" aria-label={`Primary caretaker, ${caretakerName}. This value cannot be modified.`}>
									<strong>{caretakerName}</strong>
									<span className="locked-caretaker-badge">Locked to your account</span>
								</div>
								<small className="locked-caretaker-help">The account submitting this request is automatically assigned as the primary caretaker and cannot be changed here.</small>
							</div>
						</div>
						{submitError && <p className="field-error" role="alert">{submitError}</p>}
						<button className="approve-button" type="submit">Submit child profile request</button>
					</form>
				)}
			</section>
			{showConfirmation && (
				<div className="decision-dialog-backdrop">
					<section className="decision-dialog" role="dialog" aria-modal="true" aria-labelledby="child-request-confirmation-title">
						<button className="decision-dialog-close" type="button" aria-label="Close confirmation dialog" onClick={() => setShowConfirmation(false)}>X</button>
						<p className="eyebrow">Confirm request</p>
						<h2 id="child-request-confirmation-title">Are you sure?</h2>
						<p>Submit this child profile request for staff review?</p>
						<MedicationList medications={medications.map((medication) => ({ ...medication, name: medication.name.trim(), dosage: medication.dosage.trim(), directions: medication.directions.trim(), notes: medication.notes.trim() }))} compact />
						<div className="decision-dialog-actions">
							<button className="cancel-button" type="button" onClick={() => setShowConfirmation(false)}>Cancel</button>
							<button className="approve-button" type="button" onClick={confirmRequest}>Confirm request</button>
						</div>
					</section>
				</div>
			)}
		</main>
	);
}

export default ChildRequestsPage;
