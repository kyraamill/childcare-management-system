import { useState } from "react";
import StaffNavigationBar from "../components/StaffNavigationBar";
import StaffBackButton from "../components/StaffBackButton";
import MedicationList from "../components/MedicationList";
import LoadState from "../components/LoadState";
import { api } from "../api";
import { fullName } from "../api/session";
import { withMedicationIds } from "../api/records";
import { useApiData } from "../api/useApiData";
import { formatChildGroup } from "../data/child-groups";

//"Removal" requests, each with the child's current record (medications) and secondary caretakers
async function loadRemovalRequests() {
	const requests = await api.childRequests.getQueue("Removal");
	return Promise.all(requests.map(async (request) => {
		const [child, caretakers] = await Promise.all([
			api.children.getOne(request.firstName, request.lastName).catch(() => null),
			api.secondaryCaretakers.getForChild(request.firstName, request.lastName),
		]);
		return {
			...request,
			id: fullName(request),
			medications: withMedicationIds(child?.medications),
			otherCaretakers: caretakers.map(fullName),
		};
	}));
}

function StaffRemoveRequestsPage() {
	const { data, isLoading, error, reload } = useApiData(loadRemovalRequests, []);
	const removalRequests = data ?? [];
	const [queueMessage, setQueueMessage] = useState("");
	const [busyRequestId, setBusyRequestId] = useState(null);

	//approve archives the child (the record is kept); deny deletes the request
	async function decide(request, approve) {
		setBusyRequestId(request.id);
		try {
			if (approve) await api.childRequests.approve(request.firstName, request.lastName);
			else await api.childRequests.reject(request.firstName, request.lastName);
			setQueueMessage(`${request.id} was ${approve ? "approved" : "denied"} for removal.`);
			reload();
		} catch (decisionError) {
			setQueueMessage(`Could not ${approve ? "approve" : "deny"} the request for ${request.id}: ${decisionError.message}`);
		} finally {
			setBusyRequestId(null);
		}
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
						<LoadState isLoading={isLoading} error={error} what="removal requests" />
						{!isLoading && !error && (removalRequests.length === 0 ? (
							<p className="staff-empty-state">There are no child removal requests to review.</p>
						) : (
							removalRequests.map((request) => (
								<article className="staff-child-card" key={request.id}>
									<div>
										<h3>{request.firstName} {request.lastName}</h3>
										<span className="staff-child-status">Pending review</span>
									</div>
									<div className="staff-request-details">
										<p><strong>Primary caretaker:</strong> {request.primaryCaretakerFirstName} {request.primaryCaretakerLastName}</p>
										<p><strong>Date of birth:</strong> {request.dateOfBirth}</p>
										<p><strong>Group:</strong> {formatChildGroup(request)}</p>
										<p><strong>Other caretakers:</strong> {request.otherCaretakers.length ? request.otherCaretakers.join(", ") : "None listed"}</p>
										<p><strong>Removal reason:</strong> {request.removalReason || "None given"}</p>
										<MedicationList medications={request.medications} compact />
									</div>
									<div className="staff-attendance-actions">
										<button className="approve-button" type="button" disabled={busyRequestId === request.id} onClick={() => decide(request, true)}>Approve</button>
										<button className="deny-button" type="button" disabled={busyRequestId === request.id} onClick={() => decide(request, false)}>Deny</button>
									</div>
								</article>
							))
						))}
					</div>
				</section>
			</section>
		</main>
	);
}

export default StaffRemoveRequestsPage;
