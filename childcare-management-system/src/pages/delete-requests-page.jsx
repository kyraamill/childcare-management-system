import { useState } from "react";
import { useNavigate } from "react-router-dom";
import NavigationBar from "../components/NavigationBar";

const initialRequests = [
	{
		id: 1,
		firstName: "Taylor",
		lastName: "Brown",
		username: "tbrown20",
		accountType: "caretaker",
		email: "taylor.brown@example.com",
		address: "274 Pine Street, Springfield, IL 62704",
		phone: "(217) 555-0164",
	},
];

function DeleteRequestPage() {
	const navigate = useNavigate();
	const [requests, setRequests] = useState(initialRequests);
	const [selectedRequestId, setSelectedRequestId] = useState(initialRequests[0]?.id ?? null);
	const [decisionMessage, setDecisionMessage] = useState("");

	const selectedRequest = requests.find((request) => request.id === selectedRequestId);

	function handleDecision(decision) {
		if (!selectedRequest) return;
		const action = decision === "approved" ? "approve" : "deny";
		const isConfirmed = window.confirm(`Are you sure you want to ${action} this account deletion request for ${selectedRequest.firstName} ${selectedRequest.lastName}?`);
		if (!isConfirmed) return;

		const requestIndex = requests.findIndex((request) => request.id === selectedRequest.id);
		const nextRequest = requests[requestIndex + 1] || requests[requestIndex - 1];
		setRequests((currentRequests) => currentRequests.filter((request) => request.id !== selectedRequest.id));
		setSelectedRequestId(nextRequest?.id ?? null);
		setDecisionMessage(`${selectedRequest.firstName} ${selectedRequest.lastName}'s account deletion request was ${decision}.`);
	}

	return (
		<main className="requests-page">
			<NavigationBar />
			<header className="requests-header">
				<button className="back-button" type="button" onClick={() => navigate("/administrator")}>
					Back to dashboard
				</button>
				<p className="eyebrow">Smart Children</p>
				<h1 className="admin-main-text">Delete User Requests</h1>
				<p>Review account deletion requests waiting for approval.</p>
			</header>

			{decisionMessage && <p className="request-status" role="status">{decisionMessage}</p>}

			<section className="requests-workspace" aria-label="Account deletion requests">
				<div className="request-queue-panel">
					<div className="request-panel-heading">
						<h2>Deletion request queue</h2>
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
									<span className="request-avatar">{request.firstName[0]}{request.lastName[0]}</span>
									<span className="request-list-copy">
										<strong>{request.firstName} {request.lastName}</strong>
										<span>{request.email}</span>
									</span>
								</button>
							))}
						</div>
					) : (
						<p className="empty-queue">All account deletion requests have been reviewed.</p>
					)}
				</div>

				<div className="request-details-panel" aria-live="polite">
					{selectedRequest ? (
						<>
							<p className="eyebrow">Selected deletion request</p>
							<h2>{selectedRequest.firstName} {selectedRequest.lastName}</h2>
							<dl className="request-details">
								<div><dt>Username</dt><dd>@{selectedRequest.username}</dd></div>
								<div><dt>Email address</dt><dd>{selectedRequest.email}</dd></div>
								<div><dt>Home address</dt><dd>{selectedRequest.address}</dd></div>
								<div><dt>Phone number</dt><dd>{selectedRequest.phone}</dd></div>
								<div><dt>Account Type</dt><dd>{selectedRequest.accountType}</dd></div>
							</dl>
							<div className="request-actions">
								<button className="approve-button" type="button" onClick={() => handleDecision("approved")}>Approve deletion</button>
								<button className="deny-button" type="button" onClick={() => handleDecision("denied")}>Deny deletion</button>
							</div>
						</>
					) : (
						<div className="no-selection">
							<h2>No deletion requests in queue</h2>
							<p>New account deletion requests will appear here for review.</p>
						</div>
					)}
				</div>
			</section>
		</main>
	);
}

export default DeleteRequestPage;