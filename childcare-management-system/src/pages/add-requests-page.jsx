import { useState } from "react";
import { useNavigate } from "react-router-dom";
import NavigationBar from "../components/NavigationBar";

const initialRequests = [
	{
		id: 1,
		firstName: "Avery",
		lastName: "Johnson",
        username: "ajohnson24",
        accountType: "caretaker",
		email: "avery.johnson@example.com",
		address: "1428 Maple Street, Springfield, IL 62704",
		phone: "(217) 555-0142",
	},
	{
		id: 2,
		firstName: "Jordan",
		lastName: "Williams",
        username: "jwilliams19",
        accountType: "staff",
		email: "jordan.williams@example.com",
		address: "86 Oak Avenue, Springfield, IL 62703",
		phone: "(217) 555-0188",
	},
	{
		id: 3,
		firstName: "Morgan",
		lastName: "Lee",
        username: "mlee90",
        accountType: "caretaker",
		email: "morgan.lee@example.com",
		address: "510 Cedar Lane, Springfield, IL 62702",
		phone: "(217) 555-0116",
	},
];

function AddRequestPage() {
	const navigate = useNavigate();
	const [requests, setRequests] = useState(initialRequests);
	const [selectedRequestId, setSelectedRequestId] = useState(initialRequests[0].id);
	const [decisionMessage, setDecisionMessage] = useState("");

	const selectedRequest = requests.find((request) => request.id === selectedRequestId);

	function handleDecision(decision) {
		if (!selectedRequest) return;
		const action = decision === "approved" ? "approve" : "deny";
		const isConfirmed = window.confirm(`Are you sure you want to ${action} ${selectedRequest.firstName} ${selectedRequest.lastName}'s request?`);
		if (!isConfirmed) return;

		const requestIndex = requests.findIndex((request) => request.id === selectedRequest.id);
		const nextRequest = requests[requestIndex + 1] || requests[requestIndex - 1];
		setRequests((currentRequests) => currentRequests.filter((request) => request.id !== selectedRequest.id));
		setSelectedRequestId(nextRequest?.id ?? null);
		setDecisionMessage(`${selectedRequest.firstName} ${selectedRequest.lastName}'s request was ${decision}.`);
	}

	return (
		<main className="requests-page">
			<NavigationBar />
			<header className="requests-header">
				<button className="back-button" type="button" onClick={() => navigate("/administrator")}>
					Back to dashboard
				</button>
				<p className="eyebrow">Smart Children</p>
				<h1 className="admin-main-text">Add User Requests</h1>
				<p>Review account requests waiting for approval.</p>
			</header>

			{decisionMessage && <p className="request-status" role="status">{decisionMessage}</p>}

			<section className="requests-workspace" aria-label="User account requests">
				<div className="request-queue-panel">
					<div className="request-panel-heading">
						<h2>Request queue</h2>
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
						<p className="empty-queue">All account requests have been reviewed.</p>
					)}
				</div>

				<div className="request-details-panel" aria-live="polite">
					{selectedRequest ? (
						<>
							<p className="eyebrow">Selected request</p>
							<h2>{selectedRequest.firstName} {selectedRequest.lastName}</h2>
							<dl className="request-details">
								<div><dt>Username</dt><dd>@{selectedRequest.username}</dd></div>
								<div><dt>Email address</dt><dd>{selectedRequest.email}</dd></div>
								<div><dt>Home address</dt><dd>{selectedRequest.address}</dd></div>
								<div><dt>Phone number</dt><dd>{selectedRequest.phone}</dd></div>
                                <div><dt>Account Type</dt><dd>{selectedRequest.accountType}</dd></div>
							</dl>
							<div className="request-actions">
								<button className="approve-button" type="button" onClick={() => handleDecision("approved")}>Approve request</button>
								<button className="deny-button" type="button" onClick={() => handleDecision("denied")}>Deny request</button>
							</div>
						</>
					) : (
						<div className="no-selection">
							<h2>No requests in queue</h2>
							<p>New account requests will appear here for review.</p>
						</div>
					)}
				</div>
			</section>
		</main>
	);
}

export default AddRequestPage;
