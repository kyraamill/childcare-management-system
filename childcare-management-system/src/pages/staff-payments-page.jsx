import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import StaffNavigationBar from "../components/StaffNavigationBar";
import StaffBackButton from "../components/StaffBackButton";
import LoadState from "../components/LoadState";
import { api } from "../api";
import { fullName } from "../api/session";
import { balanceOf, formatDueDate, isOverdue, nextDueDate, nowLocalISO, paymentTotals, splitDateTime, todayISO } from "../api/records";
import { useApiData } from "../api/useApiData";

//new bills are due on the last day of the current month by default
function endOfMonthISO() {
	const now = new Date();
	const last = new Date(now.getFullYear(), now.getMonth() + 1, 0);
	return `${last.getFullYear()}-${String(last.getMonth() + 1).padStart(2, "0")}-${String(last.getDate()).padStart(2, "0")}`;
}

//a payment record is a bill: how much is due, how much has been paid, when it is due, and its status
const emptyForm = () => ({ date: todayISO(), dueDate: endOfMonthISO(), amountDue: "", amountPaid: "0", status: "Pending" });
//"Overdue" is not a status you pick: it is shown automatically when an unpaid bill is past its due date
const statuses = ["Pending", "Partial", "Paid"];

async function loadPaymentsPage() {
	const [children, payments] = await Promise.all([api.children.getAll(), api.payments.getAll()]);
	return {
		children: children.filter((child) => !child.archivedStatus).map((child) => ({ ...child, id: fullName(child), name: fullName(child) })),
		payments,
	};
}

function StaffPaymentsPage() {
	const [searchParams] = useSearchParams();
	const { data, isLoading, error, reload } = useApiData(loadPaymentsPage, []);
	const children = data?.children ?? [];
	const [selectedChildId, setSelectedChildId] = useState(searchParams.get("child"));
	const [form, setForm] = useState(emptyForm);
	const [editingPayment, setEditingPayment] = useState(null);
	const [paymentToDelete, setPaymentToDelete] = useState(null);
	const [deletedPaymentIDs, setDeletedPaymentIDs] = useState(() => new Set());
	const [message, setMessage] = useState("");
	const [childSearch, setChildSearch] = useState("");
	const [isChildPickerOpen, setIsChildPickerOpen] = useState(false);
	const [isSaving, setIsSaving] = useState(false);
	const [isDeleting, setIsDeleting] = useState(false);

	const selectedChild = children.find((child) => child.id === selectedChildId) || children[0];
	const filteredChildren = children.filter((child) => {
		const searchValue = childSearch.trim().toLowerCase();
		return !searchValue || child.name.toLowerCase().includes(searchValue);
	});
	const childPayments = selectedChild ? (data?.payments ?? []).filter((payment) => (
		payment.childFirstName === selectedChild.firstName
		&& payment.childLastName === selectedChild.lastName
		&& !deletedPaymentIDs.has(payment.paymentID)
	)) : [];
	const { paid: totalPaid, due: balanceDue } = paymentTotals(childPayments);
	const upcomingDueDate = nextDueDate(childPayments);
	const overdueCount = childPayments.filter(isOverdue).length;

	function handleChildChange(childId) {
		setSelectedChildId(childId);
		setEditingPayment(null);
		setForm(emptyForm());
		setMessage("");
		setChildSearch("");
		setIsChildPickerOpen(false);
	}

	function handleFormChange(event) {
		const { name, value } = event.target;
		setForm((currentForm) => ({ ...currentForm, [name]: value }));
	}

	async function handleSubmit(event) {
		event.preventDefault();
		const amountDue = Number(form.amountDue);
		const amountPaid = Number(form.amountPaid || 0);
		if (!form.date || !amountDue || amountDue <= 0) {
			setMessage("Enter a date and an amount due greater than zero.");
			return;
		}
		if (amountPaid < 0 || amountPaid > amountDue) {
			setMessage("The amount paid must be between $0 and the amount due.");
			return;
		}
		const record = {
			childFirstName: selectedChild.firstName,
			childLastName: selectedChild.lastName,
			amountDue,
			amountPaid,
			status: form.status,
			recordedAt: `${form.date}T${splitDateTime(editingPayment?.recordedAt).time || "09:00"}`,
			//due by the end of the chosen day; left out (no due date) if the field is empty
			dueDate: form.dueDate ? `${form.dueDate}T23:59` : null,
		};
		setIsSaving(true);
		try {
			if (editingPayment) {
				//PaidAt is set the first time money is recorded, and kept after that
				const paidAt = editingPayment.paidAt ?? (amountPaid > editingPayment.amountPaid ? nowLocalISO() : null);
				await api.payments.update({ ...record, paymentID: editingPayment.paymentID, paidAt });
				setMessage(`Payment record for ${selectedChild.name} was updated.`);
			} else {
				await api.payments.create(record);
				setMessage(`Payment record for ${selectedChild.name} was added.`);
			}
			setEditingPayment(null);
			setForm(emptyForm());
			reload();
		} catch (saveError) {
			setMessage(`Could not save the payment record: ${saveError.message}`);
		} finally {
			setIsSaving(false);
		}
	}

	function handleEdit(payment) {
		setEditingPayment(payment);
		setForm({
			date: splitDateTime(payment.recordedAt).date,
			dueDate: splitDateTime(payment.dueDate).date,
			amountDue: String(payment.amountDue),
			amountPaid: String(payment.amountPaid),
			status: payment.status,
		});
		setMessage("");
	}

	function handleCancelEdit() {
		setEditingPayment(null);
		setForm(emptyForm());
	}

	async function confirmDeletePayment() {
		if (!paymentToDelete) return;
		setIsDeleting(true);
		try {
			await api.payments.remove(paymentToDelete.paymentID);
			setDeletedPaymentIDs((currentIDs) => new Set(currentIDs).add(paymentToDelete.paymentID));
			if (editingPayment?.paymentID === paymentToDelete.paymentID) {
				setEditingPayment(null);
				setForm(emptyForm());
			}
			setMessage(`Payment record for ${selectedChild.name} was deleted.`);
			setPaymentToDelete(null);
			reload();
		} catch (deleteError) {
			setMessage(`Could not delete the payment record: ${deleteError.message}`);
			setPaymentToDelete(null);
		} finally {
			setIsDeleting(false);
		}
	}

	return (
		<main className="staff-page">
			<StaffNavigationBar />
			<header className="staff-header">
				<StaffBackButton />
				<p className="eyebrow">Smart Children</p>
				<h1 className="admin-main-text">Payments</h1>
				<p>View, add, and update payment records for each child.</p>
			</header>

			{message && <p className="staff-status-message" role="status">{message}</p>}

			<section className="staff-workspace" aria-label="Child payment records">
				<section className="staff-attendance-panel" id="payments">
					<LoadState isLoading={isLoading} error={error} what="payment records" />
					{!isLoading && !error && !selectedChild && <p className="staff-empty-state">There are no children in the database yet.</p>}
					{!isLoading && !error && selectedChild && (<>
					<div className="staff-panel-heading">
						<div>
							<p className="eyebrow">Payment records</p>
							<h2>Choose a child</h2>
						</div>
						<span className="queue-count">{childPayments.length}</span>
					</div>

					<div className="staff-action-form">
						<span className="staff-form-field-label">Child</span>
						<div className="child-picker">
							<button
								className="child-picker-trigger"
								type="button"
								aria-haspopup="listbox"
								aria-expanded={isChildPickerOpen}
								onClick={() => setIsChildPickerOpen((isOpen) => !isOpen)}
							>
									{selectedChild.name}
								<span aria-hidden="true">{isChildPickerOpen ? "^" : "v"}</span>
							</button>
							{isChildPickerOpen && (
								<div className="child-picker-menu">
									<input
										className="child-picker-search"
										id="payment-child-search"
										type="search"
										value={childSearch}
										onChange={(event) => setChildSearch(event.target.value)}
										placeholder="Search by child name"
										autoFocus
									/>
									<div role="listbox" aria-label="Children">
										{filteredChildren.length > 0 ? filteredChildren.map((child) => (
											<button
												className={`child-picker-option ${child.id === selectedChild.id ? "selected" : ""}`}
												key={child.id}
												type="button"
												role="option"
												aria-selected={child.id === selectedChild.id}
												onClick={() => handleChildChange(child.id)}
											>
															{child.name}
											</button>
										)) : <p className="child-picker-empty">No children found.</p>}
									</div>
								</div>
							)}
						</div>
					</div>

					<div className="staff-payment-summary">
						<div><span>Child</span><strong>{selectedChild.name}</strong></div>
						<div><span>Paid total</span><strong>${totalPaid.toFixed(2)}</strong></div>
						<div><span>Balance due</span><strong>${balanceDue.toFixed(2)}</strong></div>
						<div><span>Next due date</span><strong>{upcomingDueDate ? formatDueDate(upcomingDueDate) : "None"}</strong></div>
						<div><span>Overdue bills</span><strong className={overdueCount > 0 ? "payment-overdue-text" : ""}>{overdueCount}</strong></div>
						<div><span>Records</span><strong>{childPayments.length}</strong></div>
					</div>

					<div className="staff-payment-layout">
						<section aria-labelledby="payment-history-heading">
							<div className="staff-panel-heading">
								<div><p className="eyebrow">View records</p><h2 id="payment-history-heading">{selectedChild.name}&apos;s payments</h2></div>
							</div>
							<div className="staff-child-list">
								{childPayments.length === 0 ? <p className="staff-empty-state staff-payment-empty-state">No payment records for this child.</p> : childPayments.map((payment) => (
									<article className="staff-child-card payment-record-card" key={payment.paymentID}>
										<div>
											<h3>${payment.amountDue.toFixed(2)}</h3>
											<span className={`staff-child-status ${payment.status === "Paid" ? "present" : ""}`}>{payment.status}</span>
											{isOverdue(payment) && <span className="staff-child-status overdue">Overdue</span>}
										</div>
										<div className="staff-request-details">
											<p><strong>Billed:</strong> {splitDateTime(payment.recordedAt).date}</p>
											<p><strong>Due:</strong> {formatDueDate(payment.dueDate)}</p>
											<p><strong>Paid:</strong> ${payment.amountPaid.toFixed(2)}{payment.paidAt && ` (last payment ${splitDateTime(payment.paidAt).date})`}</p>
											<p><strong>Remaining:</strong> ${balanceOf(payment).toFixed(2)}</p>
										</div>
										<div className="staff-attendance-actions">
											<button className="deny-button" type="button" onClick={() => handleEdit(payment)}>Update record</button>
											<button
												className="payment-delete-button"
												type="button"
												aria-label={`Delete payment record for ${selectedChild.name}, $${payment.amountDue.toFixed(2)}`}
												title="Delete payment record"
												onClick={() => { setPaymentToDelete(payment); setMessage(""); }}
											>
												<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
													<path d="M3 6h18M8 6V4h8v2m3 0-1 14H6L5 6m4 4v6m6-6v6" />
												</svg>
											</button>
										</div>
									</article>
								))}
							</div>
						</section>

						<form className="staff-payment-form" onSubmit={handleSubmit}>
							<div className="staff-panel-heading">
								<div><p className="eyebrow">{editingPayment ? "Update record" : "Add record"}</p><h2>{editingPayment ? "Edit payment" : "New payment"}</h2></div>
							</div>
							<div className="staff-form-grid">
								<label className="staff-form-field"><span>Date billed</span><input name="date" type="date" value={form.date} onChange={handleFormChange} required /></label>
								<label className="staff-form-field"><span>Due date</span><input name="dueDate" type="date" value={form.dueDate} onChange={handleFormChange} /></label>
								<label className="staff-form-field"><span>Amount due</span><input name="amountDue" type="number" min="0.01" step="0.01" value={form.amountDue} onChange={handleFormChange} placeholder="0.00" required /></label>
								<label className="staff-form-field"><span>Amount paid</span><input name="amountPaid" type="number" min="0" step="0.01" value={form.amountPaid} onChange={handleFormChange} placeholder="0.00" /></label>
								<label className="staff-form-field"><span>Status</span><select name="status" value={form.status} onChange={handleFormChange}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label>
							</div>
							<div className="staff-attendance-actions">
								<button className="approve-button" type="submit" disabled={isSaving}>{editingPayment ? "Save changes" : "Add payment"}</button>
								{editingPayment && <button className="deny-button" type="button" onClick={handleCancelEdit}>Cancel</button>}
							</div>
						</form>
					</div>
					</>)}
				</section>
			</section>
			{paymentToDelete && (
				<div className="decision-dialog-backdrop">
					<section className="decision-dialog" role="dialog" aria-modal="true" aria-labelledby="delete-payment-title">
						<button className="decision-dialog-close" type="button" aria-label="Close delete confirmation" disabled={isDeleting} onClick={() => setPaymentToDelete(null)}>X</button>
						<p className="eyebrow">Delete payment record</p>
						<h2 id="delete-payment-title">Delete this record?</h2>
						<p>This will permanently delete the ${paymentToDelete.amountDue.toFixed(2)} payment record for {selectedChild.name}. This action can&apos;t be undone.</p>
						<div className="decision-dialog-actions">
							<button className="cancel-button" type="button" disabled={isDeleting} onClick={() => setPaymentToDelete(null)}>Cancel</button>
							<button className="deny-button" type="button" disabled={isDeleting} onClick={confirmDeletePayment}>{isDeleting ? "Deleting..." : "Delete record"}</button>
						</div>
					</section>
				</div>
			)}
		</main>
	);
}

export default StaffPaymentsPage;
