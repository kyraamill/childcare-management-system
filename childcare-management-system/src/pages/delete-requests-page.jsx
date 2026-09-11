import { useState } from "react";
import { useNavigate } from "react-router-dom";
import NavigationBar from "../components/NavigationBar";

const initialRequests = [
	{
		id: 1,
		firstName: "Taylor",
		lastName: "Brown",
		username: "tbrown20",
		accountType: "Caretaker",
		email: "taylor.brown@example.com",
		mailingAddress: "274 Pine Street, Springfield, IL 62704",
		phone: "(217) 555-0164",
	},
];

function DeleteRequestPage() {
	const navigate = useNavigate();
	const [requests, setRequests] = useState(initialRequests);
	const [selectedRequestId, setSelectedRequestId] = useState(initialRequests[0]?.id ?? null);
	const [decisionMessage, setDecisionMessage] = useState("");
	const [pendingDecision, setPendingDecision] = useState(null);

	const selectedRequest = requests.find((request) => request.id === selectedRequestId);

	function handleDecision(decision) {
		if (!selectedRequest) return;
		setPendingDecision({ decision, request: selectedRequest });
	}

	function confirmDecision() {
		if (!pendingDecision) return;
		const { decision, request } = pendingDecision;

		const requestIndex = requests.findIndex((currentRequest) => currentRequest.id === request.id);
		const nextRequest = requests[requestIndex + 1] || requests[requestIndex - 1];
		setRequests((currentRequests) => currentRequests.filter((currentRequest) => currentRequest.id !== request.id));
		setSelectedRequestId(nextRequest?.id ?? null);
		setDecisionMessage(`${request.firstName} ${request.lastName}'s account removal request was ${decision}.`);
		setPendingDecision(null);
	}

	return (
		<main className="requests-page">
			<NavigationBar />
			<header className="requests-header">
				<button className="back-button" type="button" onClick={() => navigate("/administrator")}>
					Back to dashboard
				</button>
				<p className="eyebrow">Smart Children</p>
				<h1 className="admin-main-text">Remove User Requests</h1>
				<p>Review account removal requests waiting for approval.</p>
			</header>

			{decisionMessage && <p className="request-status" role="status">{decisionMessage}</p>}

			<section className="requests-workspace" aria-label="Account removal requests">
				<div className="request-queue-panel">
					<div className="request-panel-heading">
						<h2>Removal request queue</h2>
						<span className="queue-count">{requests.length}</span>
					</div>
					{requests.length > 0 ? (
						<div className="request-list">
							{requests.map((request) => (
								<button
									className={`request-list-item${request.id === selectedRequestId ? " selected" : ""}`}
									key={request.id}
									type="button"
									onClick={() => {
										setSelectedRequestId(request.id);
										setDecisionMessage("");
									}}
									aria-pressed={request.id === selectedRequestId}
								>
									<span className={`request-avatar request-avatar--${request.accountType.toLowerCase().replace(/\s+/g, "-")}`}>{request.firstName[0]}{request.lastName[0]}</span>
									<span className="request-list-copy">
										<strong>{request.firstName} {request.lastName}</strong>
										<span>@{request.username}</span>
									</span>
								</button>
							))}
						</div>
					) : (
						<p className="empty-queue">All account removal requests have been reviewed.</p>
					)}
				</div>

				<div className="request-details-panel" aria-live="polite">
					{selectedRequest ? (
						<>
							<p className="eyebrow">Selected removal request</p>
							<h2>{selectedRequest.firstName} {selectedRequest.lastName}</h2>
							<dl className="request-details">
								<div><dt>Username</dt><dd>@{selectedRequest.username}</dd></div>
								<div><dt>Email address</dt><dd>{selectedRequest.email}</dd></div>
								{selectedRequest.accountType.toLowerCase() === "caretaker" && <div><dt>Mailing address</dt><dd>{selectedRequest.mailingAddress}</dd></div>}
								<div><dt>Phone number</dt><dd>{selectedRequest.phone}</dd></div>
								<div><dt>Account Type</dt><dd>{selectedRequest.accountType}</dd></div>
							</dl>
							<div className="request-actions">
								<button className="approve-button" type="button" onClick={() => handleDecision("approved")}>Approve removal</button>
								<button className="deny-button" type="button" onClick={() => handleDecision("denied")}>Deny removal</button>
							</div>
						</>
					) : (
						<div className="no-selection">
							<h2>No removal requests in queue</h2>
							<p>New account removal requests will appear here for review.</p>
						</div>
					)}
				</div>
			</section>
			{pendingDecision && (
				<div className="decision-dialog-backdrop">
					<section className="decision-dialog" role="dialog" aria-modal="true" aria-labelledby="remove-decision-title">
						<button className="decision-dialog-close" type="button" aria-label="Close confirmation dialog" onClick={() => setPendingDecision(null)}>X</button>
						<p className="eyebrow">Review removal</p>
						<h2 id="remove-decision-title">{pendingDecision.decision === "approved" ? "Approve this removal?" : "Deny this removal?"}</h2>
						<p>Are you sure you want to {pendingDecision.decision === "approved" ? "approve" : "deny"} {pendingDecision.request.firstName} {pendingDecision.request.lastName}'s account removal request?</p>
						<div className="decision-dialog-actions">
							<button className="cancel-button" type="button" onClick={() => setPendingDecision(null)}>Cancel</button>
							<button className={pendingDecision.decision === "approved" ? "approve-button" : "deny-button"} type="button" onClick={confirmDecision}>{pendingDecision.decision === "approved" ? "Approve removal" : "Deny removal"}</button>
						</div>
					</section>
				</div>
			)}
		</main>
	);
}

export default DeleteRequestPage;