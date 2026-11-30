import { useState } from "react";
import { useNavigate } from "react-router-dom";
import NavigationBar from "../components/NavigationBar";
import LoadState from "../components/LoadState";
import { api } from "../api";
import { fullName } from "../api/session";
import { accountTypeLabel, formatAddress } from "../api/records";
import { useApiData } from "../api/useApiData";

//"Removal" user requests, with the username of the account each one would archive
async function loadRemovalRequests() {
	const [requests, staff, caretakers] = await Promise.all([
		api.userRequests.getQueue("Removal"),
		api.staff.getAll(),
		api.primaryCaretakers.getAll(),
	]);
	const usernames = Object.fromEntries([...staff, ...caretakers].map((person) => [fullName(person).toLowerCase(), person.username]));
	return requests.map((request) => ({
		...request,
		id: fullName(request),
		username: usernames[fullName(request).toLowerCase()] ?? null,
		accountType: accountTypeLabel(request.accountType),
		mailingAddress: formatAddress(request),
	}));
}

function DeleteRequestPage() {
	const navigate = useNavigate();
	const { data, isLoading, error, reload } = useApiData(loadRemovalRequests, []);
	const requests = data ?? [];
	const [selectedRequestId, setSelectedRequestId] = useState(null);
	const [decisionMessage, setDecisionMessage] = useState("");
	const [pendingDecision, setPendingDecision] = useState(null);
	const [isSaving, setIsSaving] = useState(false);

	const selectedRequest = requests.find((request) => request.id === selectedRequestId) || requests[0];

	function handleDecision(decision) {
		if (!selectedRequest) return;
		setPendingDecision({ decision, request: selectedRequest });
	}

	//approving archives the staff member or caretaker (they can no longer log in); denying deletes the request
	async function confirmDecision() {
		if (!pendingDecision) return;
		const { decision, request } = pendingDecision;
		setIsSaving(true);
		try {
			if (decision === "approved") await api.userRequests.approve(request.firstName, request.lastName);
			else await api.userRequests.reject(request.firstName, request.lastName);
			const requestIndex = requests.findIndex((currentRequest) => currentRequest.id === request.id);
			const nextRequest = requests[requestIndex + 1] || requests[requestIndex - 1];
			setSelectedRequestId(nextRequest?.id ?? null);
			setDecisionMessage(`${request.firstName} ${request.lastName}'s account removal request was ${decision}.`);
			reload();
		} catch (decisionError) {
			setDecisionMessage(`Could not update ${request.firstName} ${request.lastName}'s removal request: ${decisionError.message}`);
		} finally {
			setIsSaving(false);
			setPendingDecision(null);
		}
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
					<LoadState isLoading={isLoading} error={error} what="removal requests" />
					{!isLoading && !error && (requests.length > 0 ? (
						<div className="request-list">
							{requests.map((request) => (
								<button
									className={`request-list-item${request.id === selectedRequest?.id ? " selected" : ""}`}
									key={request.id}
									type="button"
									onClick={() => {
										setSelectedRequestId(request.id);
										setDecisionMessage("");
									}}
									aria-pressed={request.id === selectedRequest?.id}
								>
									<span className={`request-avatar request-avatar--${request.accountType.toLowerCase().replace(/\s+/g, "-")}`}>{request.firstName[0]}{request.lastName[0]}</span>
									<span className="request-list-copy">
										<strong>{request.firstName} {request.lastName}</strong>
										<span>{request.username ? `@${request.username}` : request.email}</span>
									</span>
								</button>
							))}
						</div>
					) : (
						<p className="empty-queue">All account removal requests have been reviewed.</p>
					))}
				</div>

				<div className="request-details-panel" aria-live="polite">
					{selectedRequest ? (
						<>
							<p className="eyebrow">Selected removal request</p>
							<h2>{selectedRequest.firstName} {selectedRequest.lastName}</h2>
							<dl className="request-details">
								<div><dt>Username</dt><dd>{selectedRequest.username ? `@${selectedRequest.username}` : "No matching account found"}</dd></div>
								<div><dt>Email address</dt><dd>{selectedRequest.email}</dd></div>
								{selectedRequest.accountType.toLowerCase() === "caretaker" && <div><dt>Mailing address</dt><dd>{selectedRequest.mailingAddress || "Not provided"}</dd></div>}
								<div><dt>Phone number</dt><dd>{selectedRequest.phone}</dd></div>
								<div><dt>Account Type</dt><dd>{selectedRequest.accountType}</dd></div>
								<div><dt>Reason</dt><dd>{selectedRequest.removalReason || "None given"}</dd></div>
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
							<button className={pendingDecision.decision === "approved" ? "approve-button" : "deny-button"} type="button" disabled={isSaving} onClick={confirmDecision}>{pendingDecision.decision === "approved" ? "Approve removal" : "Deny removal"}</button>
						</div>
					</section>
				</div>
			)}
		</main>
	);
}

export default DeleteRequestPage;
