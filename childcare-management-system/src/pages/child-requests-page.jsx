import { useState } from "react";
import { useNavigate } from "react-router-dom";
import CaretakerNavigationBar from "../components/CaretakerNavigationBar";

function ChildRequestsPage() {
	const navigate = useNavigate();
	const caretakerName = sessionStorage.getItem("caretakerDisplayName") || "Jane Doe";
	const [submitted, setSubmitted] = useState(false);
	const [showConfirmation, setShowConfirmation] = useState(false);

	function handleSubmit(event) {
		event.preventDefault();
		setShowConfirmation(true);
	}

	function confirmRequest() {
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
								<input name="firstName" type="text" required />
							</label>
							<label className="staff-form-field">
								<span>Child last name</span>
								<input name="lastName" type="text" required />
							</label>
							<label className="staff-form-field full-width">
								<span>Date of birth</span>
								<input name="dateOfBirth" type="date" required />
							</label>
							<label className="staff-form-field full-width">
								<span>Medication information</span>
								<textarea name="medication" placeholder="List medication or enter None" />
							</label>
							<div className="staff-form-field full-width">
								<span>Primary caretaker</span>
								<div className="locked-caretaker-field" aria-label={`Primary caretaker, ${caretakerName}. This value cannot be modified.`}>
									<strong>{caretakerName}</strong>
									<span className="locked-caretaker-badge">Locked to your account</span>
								</div>
								<small className="locked-caretaker-help">The account submitting this request is automatically assigned as the primary caretaker and cannot be changed here.</small>
							</div>
						</div>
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
