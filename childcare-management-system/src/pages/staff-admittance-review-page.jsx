import { useState } from "react";
import StaffNavigationBar from "../components/StaffNavigationBar";
import StaffBackButton from "../components/StaffBackButton";
import MedicationList from "../components/MedicationList";
import LoadState from "../components/LoadState";
import { api } from "../api";
import { fullName } from "../api/session";
import { parseMedicationInfo } from "../api/records";
import { useApiData } from "../api/useApiData";
import { formatChildGroup } from "../data/child-groups";

function StaffAdmittanceReviewPage() {
	//"Add" child requests waiting in the queue, oldest first
	const { data, isLoading, error, reload } = useApiData(() => api.childRequests.getQueue("Add"), []);
	const admissionRequests = (data ?? []).map((request) => ({
		...request,
		id: fullName(request),
		medications: parseMedicationInfo(request.medicationInfo),
	}));
	const [queueMessage, setQueueMessage] = useState("");
	const [busyRequestId, setBusyRequestId] = useState(null);

	//accept creates the child record (with medications); deny deletes the request
	async function decide(request, accept) {
		setBusyRequestId(request.id);
		try {
			if (accept) await api.childRequests.approve(request.firstName, request.lastName);
			else await api.childRequests.reject(request.firstName, request.lastName);
			setQueueMessage(`${request.id} was ${accept ? "accepted for admission" : "denied"}.`);
			reload();
		} catch (decisionError) {
			setQueueMessage(`Could not ${accept ? "accept" : "deny"} ${request.id}: ${decisionError.message}`);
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
						<LoadState isLoading={isLoading} error={error} what="admittance requests" />
						{!isLoading && !error && (admissionRequests.length === 0 ? (
							<p className="staff-empty-state">There are no pending requests to review.</p>
						) : (
							admissionRequests.map((request) => (
								<article className="staff-child-card" key={request.id}>
									<div>
										<h3>{request.firstName} {request.lastName}</h3>
										<span className="staff-child-status">Pending review</span>
									</div>
									<div className="staff-request-details">
										<p><strong>Primary caretaker:</strong> {request.primaryCaretakerFirstName} {request.primaryCaretakerLastName}</p>
										<p><strong>Date of birth:</strong> {request.dateOfBirth}</p>
										<p><strong>Group:</strong> {formatChildGroup(request)}</p>
										<MedicationList medications={request.medications} compact />
									</div>
									<div className="staff-attendance-actions">
										<button className="approve-button" type="button" disabled={busyRequestId === request.id} onClick={() => decide(request, true)}>Accept</button>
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

export default StaffAdmittanceReviewPage;
