import { useState } from "react";
import StaffNavigationBar from "../components/StaffNavigationBar";
import StaffBackButton from "../components/StaffBackButton";
import MedicationList from "../components/MedicationList";
import { formatChildGroup } from "../data/child-groups";

const initialRemovalRequests = [
	{
		id: 1,
		childFirstName: "Liam",
		childLastName: "Garcia",
		primaryCaretakerFirstName: "Elena",
		primaryCaretakerLastName: "Garcia",
		dateOfBirth: "2019-06-12",
		medications: [],
		group: "Bluebirds",
		otherCaretakers: ["Carlos Garcia", "Marta Garcia"],
		removalReason: "We are moving out of the area and will no longer use this childcare program.",
		status: "Pending review",
	},
	{
		id: 2,
		childFirstName: "Noah",
		childLastName: "Patel",
		primaryCaretakerFirstName: "Priya",
		primaryCaretakerLastName: "Patel",
		dateOfBirth: "2020-09-03",
		medications: [{
			id: "epinephrine",
			name: "Epinephrine auto-injector",
			dosage: "As prescribed",
			directions: "Use in emergencies",
			notes: "",
		}],
		group: "Bluebirds",
		otherCaretakers: ["Raj Patel"],
		removalReason: "We have transferred to another childcare provider.",
		status: "Pending review",
	},
];

function StaffRemoveRequestsPage() {
	const [removalRequests, setRemovalRequests] = useState(initialRemovalRequests);
	const [queueMessage, setQueueMessage] = useState("");

	function handleDenyRequest(requestId) {
		const deniedRequest = removalRequests.find((currentRequest) => currentRequest.id === requestId);
		if (!deniedRequest) return;

		setRemovalRequests((currentRequests) => currentRequests.filter((currentRequest) => currentRequest.id !== requestId));
		setQueueMessage(`${deniedRequest.childFirstName} ${deniedRequest.childLastName} was denied for removal.`);
	}

	function handleApproveRequest(requestId) {
		const approvedRequest = removalRequests.find((currentRequest) => currentRequest.id === requestId);
		if (!approvedRequest) return;

		setRemovalRequests((currentRequests) => currentRequests.filter((currentRequest) => currentRequest.id !== requestId));
		setQueueMessage(`${approvedRequest.childFirstName} ${approvedRequest.childLastName} was approved for removal.`);
	}

	return (
		<main className="staff-page">
			<StaffNavigationBar />
			<header className="staff-header">
				<StaffBackButton />
				<p className="eyebrow">Smart Children</p>
				<h1 className="admin-main-text"><span className="staff-review-icon staff-review-icon--remove" aria-hidden="true">-</span>Child removal review</h1>
				<p>Review requests to remove a child and decide whether to approve or deny each one.</p>
			</header>

			{queueMessage && <p className="staff-status-message" role="status">{queueMessage}</p>}

			<section className="staff-workspace" aria-label="Child removal review requests">
				<section className="staff-attendance-panel">
					<div className="staff-panel-heading">
						<div>
							<p className="eyebrow">Pending review</p>
							<h2>Child removal requests</h2>
						</div>
						<span className="queue-count">{removalRequests.length}</span>
					</div>
					<div className="staff-child-list">
						{removalRequests.length === 0 ? (
							<p className="staff-empty-state">There are no child removal requests to review.</p>
						) : (
							removalRequests.map((request) => (
								<article className="staff-child-card" key={request.id}>
									<div>
										<h3>{request.childFirstName} {request.childLastName}</h3>
										<span className="staff-child-status">{request.status}</span>
									</div>
									<div className="staff-request-details">
										<p><strong>Primary caretaker:</strong> {request.primaryCaretakerFirstName} {request.primaryCaretakerLastName}</p>
										<p><strong>Date of birth:</strong> {request.dateOfBirth}</p>
										<p><strong>Group:</strong> {formatChildGroup(request)}</p>
										<p><strong>Other caretakers:</strong> {request.otherCaretakers.length ? request.otherCaretakers.join(", ") : "None listed"}</p>
										<p><strong>Removal reason:</strong> {request.removalReason}</p>
										<MedicationList medications={request.medications} compact />
									</div>
									<div className="staff-attendance-actions">
										<button className="approve-button" type="button" onClick={() => handleApproveRequest(request.id)}>Approve</button>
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

export default StaffRemoveRequestsPage;
