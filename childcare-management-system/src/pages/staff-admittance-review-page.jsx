import { useState } from "react";
import StaffNavigationBar from "../components/StaffNavigationBar";
import StaffBackButton from "../components/StaffBackButton";
import MedicationList from "../components/MedicationList";

const initialAdmissionRequests = [
	{
		id: 1,
		childFirstName: "Avery",
		childLastName: "Johnson",
		primaryCaretakerFirstName: "Maria",
		primaryCaretakerLastName: "Johnson",
		dateOfBirth: "2021-04-15",
		medications: [],
		group: "Bluebirds",
		otherCaretakers: ["David Johnson", "Sofia Johnson"],
		status: "Pending review",
	},
	{
		id: 2,
		childFirstName: "Jordan",
		childLastName: "Williams",
		primaryCaretakerFirstName: "Tanya",
		primaryCaretakerLastName: "Williams",
		dateOfBirth: "2020-11-09",
		medications: [{
			id: "cetirizine",
			name: "Cetirizine",
			dosage: "As prescribed",
			directions: "Once daily",
			notes: "",
		}],
		group: "Bluebirds",
		otherCaretakers: ["Marcus Williams"],
		status: "Pending review",
	},
];

function StaffAdmittanceReviewPage() {
	const [admissionRequests, setAdmissionRequests] = useState(initialAdmissionRequests);
	const [queueMessage, setQueueMessage] = useState("");

	function handleDenyRequest(requestId) {
		const deniedRequest = admissionRequests.find((currentRequest) => currentRequest.id === requestId);
		if (!deniedRequest) return;

		setAdmissionRequests((currentRequests) => currentRequests.filter((currentRequest) => currentRequest.id !== requestId));
		setQueueMessage(`${deniedRequest.childFirstName} ${deniedRequest.childLastName} was denied.`);
	}

	function handleAcceptRequest(requestId) {
		const acceptedRequest = admissionRequests.find((currentRequest) => currentRequest.id === requestId);
		if (!acceptedRequest) return;

		setAdmissionRequests((currentRequests) => currentRequests.filter((currentRequest) => currentRequest.id !== requestId));
		setQueueMessage(`${acceptedRequest.childFirstName} ${acceptedRequest.childLastName} was accepted for admission.`);
	}

	return (
		<main className="staff-page">
			<StaffNavigationBar />
			<header className="staff-header">
				<StaffBackButton />
				<p className="eyebrow">Smart Children</p>
				<h1 className="admin-main-text"><span className="staff-review-icon staff-review-icon--admit" aria-hidden="true">+</span>Admittance review</h1>
				<p>Review caretaker requests and make a final accept or deny decision for each child.</p>
			</header>

			{queueMessage && <p className="staff-status-message" role="status">{queueMessage}</p>}

			<section className="staff-workspace" aria-label="Admittance review queue">
				<section className="staff-attendance-panel" id="admittance-queue">
					<div className="staff-panel-heading">
						<div>
							<p className="eyebrow">Pending review</p>
							<h2>Child Admittance requests awaiting decision</h2>
						</div>
						<span className="queue-count">{admissionRequests.length}</span>
					</div>
					<div className="staff-child-list">
						{admissionRequests.length === 0 ? (
							<p className="staff-empty-state">There are no pending requests to review.</p>
						) : (
							admissionRequests.map((request) => (
								<article className="staff-child-card" key={request.id}>
									<div>
										<h3>{request.childFirstName} {request.childLastName}</h3>
										<span className="staff-child-status">{request.status}</span>
									</div>
									<div className="staff-request-details">
										<p><strong>Primary caretaker:</strong> {request.primaryCaretakerFirstName} {request.primaryCaretakerLastName}</p>
										<p><strong>Date of birth:</strong> {request.dateOfBirth}</p>
										<p><strong>Other caretakers:</strong> {request.otherCaretakers.length ? request.otherCaretakers.join(", ") : "None listed"}</p>
										<MedicationList medications={request.medications} compact />
									</div>
									<div className="staff-attendance-actions">
										<button className="approve-button" type="button" onClick={() => handleAcceptRequest(request.id)}>Accept</button>
										<button className="deny-button" type="button" onClick={() => handleDenyRequest(request.id)}>Deny</button>
									</div>
								</article>
							))
						)}
					</div>
				</section>
			</section>
		</main>
	);
}

export default StaffAdmittanceReviewPage;
