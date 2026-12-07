import { useState } from "react";
import { useNavigate } from "react-router-dom";
import NavigationBar from "../components/NavigationBar";
import LoadState from "../components/LoadState";
import { api } from "../api";
import { fullName } from "../api/session";
import { accountTypeLabel, formatAddress } from "../api/records";
import { useApiData } from "../api/useApiData";

function AddRequestPage() {
	const navigate = useNavigate();
	//"Add" user requests waiting in the queue, oldest first
	const { data, isLoading, error, reload } = useApiData(() => api.userRequests.getQueue("Add"), []);
	const requests = (data ?? []).map((request) => ({
		...request,
		id: fullName(request),
		accountType: accountTypeLabel(request.accountType),
		mailingAddress: formatAddress(request),
	}));
	const [selectedRequestId, setSelectedRequestId] = useState(null);
	const [decisionMessage, setDecisionMessage] = useState("");
	const [pendingDecision, setPendingDecision] = useState(null);
	const [newLogin, setNewLogin] = useState(null);
	const [isSaving, setIsSaving] = useState(false);

	const selectedRequest = requests.find((request) => request.id === selectedRequestId) || requests[0];

	function handleDecision(decision) {
		if (!selectedRequest) return;
		setPendingDecision({ decision, request: selectedRequest });
	}

	//approving creates the login and the staff / caretaker record; denying deletes the request
	async function confirmDecision() {
		if (!pendingDecision) return;
		const { decision, request } = pendingDecision;
		setIsSaving(true);
		try {
			if (decision === "approved") {
				const result = await api.userRequests.approve(request.firstName, request.lastName);
				setDecisionMessage(result?.emailSent
					? `${request.firstName} ${request.lastName}'s request was approved. An email was sent to ${request.email}.`
					: `${request.firstName} ${request.lastName}'s request was approved, but the notification email could not be sent: ${result?.emailError || "check the server's SMTP settings."}`);
				if (result?.username) {
					setNewLogin({ ...result, name: request.id, email: request.email });
				}
			} else {
				const result = await api.userRequests.reject(request.firstName, request.lastName);
				setDecisionMessage(result?.emailSent
					? `${request.firstName} ${request.lastName}'s request was denied. An email was sent to ${request.email}.`
					: `${request.firstName} ${request.lastName}'s request was denied, but the notification email could not be sent: ${result?.emailError || "check the server's SMTP settings."}`);
			}
			const requestIndex = requests.findIndex((currentRequest) => currentRequest.id === request.id);
			const nextRequest = requests[requestIndex + 1] || requests[requestIndex - 1];
			setSelectedRequestId(nextRequest?.id ?? null);
			reload();
		} catch (decisionError) {
			setDecisionMessage(`Could not update ${request.firstName} ${request.lastName}'s request: ${decisionError.message}`);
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
					<LoadState isLoading={isLoading} error={error} what="account requests" />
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
										<span>{request.email}</span>
									</span>
								</button>
							))}
						</div>
					) : (
						<p className="empty-queue">All account requests have been reviewed.</p>
					))}
				</div>

				<div className="request-details-panel" aria-live="polite">
					{selectedRequest ? (
						<>
							<p className="eyebrow">Selected request</p>
							<h2>{selectedRequest.firstName} {selectedRequest.lastName}</h2>
							<dl className="request-details">
								<div><dt>Username</dt><dd>Generated when the request is approved</dd></div>
								<div><dt>Email address</dt><dd>{selectedRequest.email}</dd></div>
								{selectedRequest.accountType.toLowerCase() === "caretaker" && <div><dt>Mailing address</dt><dd>{selectedRequest.mailingAddress || "Not provided"}</dd></div>}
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
			{pendingDecision && (
				<div className="decision-dialog-backdrop">
					<section className="decision-dialog" role="dialog" aria-modal="true" aria-labelledby="add-decision-title">
						<button className="decision-dialog-close" type="button" aria-label="Close confirmation dialog" onClick={() => setPendingDecision(null)}>X</button>
						<p className="eyebrow">Review request</p>
						<h2 id="add-decision-title">{pendingDecision.decision === "approved" ? "Approve this request?" : "Deny this request?"}</h2>
						<p>Are you sure you want to {pendingDecision.decision === "approved" ? "approve" : "deny"} {pendingDecision.request.firstName} {pendingDecision.request.lastName}'s account request?</p>
						<div className="decision-dialog-actions">
							<button className="cancel-button" type="button" onClick={() => setPendingDecision(null)}>Cancel</button>
							<button className={pendingDecision.decision === "approved" ? "approve-button" : "deny-button"} type="button" disabled={isSaving} onClick={confirmDecision}>{pendingDecision.decision === "approved" ? "Approve request" : "Deny request"}</button>
						</div>
					</section>
				</div>
			)}
			{newLogin && (
				<div className="decision-dialog-backdrop">
					<section className="decision-dialog" role="dialog" aria-modal="true" aria-labelledby="new-login-title">
						<button className="decision-dialog-close" type="button" aria-label="Close new account details" onClick={() => setNewLogin(null)}>X</button>
						<p className="eyebrow">Account created</p>
						<h2 id="new-login-title">Login details for {newLogin.name}</h2>
						<p>{newLogin.emailSent
							? `An email with these login details was sent to ${newLogin.email}.`
							: `The notification email could not be sent: ${newLogin.emailError || "check the server's SMTP settings."} The password is shown here once and can&apos;t be viewed again.`}</p>
						<dl className="request-details">
							<div><dt>Username</dt><dd>{newLogin.username}</dd></div>
							<div><dt>Temporary password</dt><dd>{newLogin.password}</dd></div>
						</dl>
						<div className="decision-dialog-actions">
							<button className="approve-button" type="button" onClick={() => setNewLogin(null)}>Done</button>
						</div>
					</section>
				</div>
			)}
		</main>
	);
}

export default AddRequestPage;
