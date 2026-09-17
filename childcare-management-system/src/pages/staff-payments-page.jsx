import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import StaffNavigationBar from "../components/StaffNavigationBar";

const initialPaymentRecords = [
	{
		id: 1,
		childId: 1,
		date: "2026-09-01",
		amount: "850.00",
		method: "Bank transfer",
		status: "Paid",
		notes: "September childcare fees",
	},
	{
		id: 2,
		childId: 2,
		date: "2026-09-03",
		amount: "850.00",
		method: "Card",
		status: "Paid",
		notes: "September childcare fees",
	},
	{
		id: 3,
		childId: 1,
		date: "2026-09-10",
		amount: "45.00",
		method: "Cash",
		status: "Pending",
		notes: "Late pick-up fee",
	},
];

const children = [
	{ id: 1, name: "Avery Johnson", group: "Sunflowers" },
	{ id: 2, name: "Jordan Williams", group: "Bluebirds" },
	{ id: 3, name: "Sofia Martinez", group: "Sunflowers" },
];

const emptyForm = {
	date: new Date().toISOString().slice(0, 10),
	amount: "",
	method: "Bank transfer",
	status: "Paid",
	notes: "",
};

function StaffPaymentsPage() {
	const [searchParams] = useSearchParams();
	const [paymentRecords, setPaymentRecords] = useState(initialPaymentRecords);
	const requestedChildName = searchParams.get("child");
	const requestedChild = children.find((child) => child.name === requestedChildName);
	const [selectedChildId, setSelectedChildId] = useState(requestedChild?.id || children[0].id);
	const [form, setForm] = useState(emptyForm);
	const [editingPaymentId, setEditingPaymentId] = useState(null);
	const [message, setMessage] = useState("");

	const selectedChild = children.find((child) => child.id === Number(selectedChildId));
	const childPayments = paymentRecords.filter((payment) => payment.childId === Number(selectedChildId));
	const totalPaid = childPayments
		.filter((payment) => payment.status === "Paid")
		.reduce((total, payment) => total + Number(payment.amount), 0);

	function handleChildChange(event) {
		setSelectedChildId(Number(event.target.value));
		setEditingPaymentId(null);
		setForm(emptyForm);
		setMessage("");
	}

	function handleFormChange(event) {
		const { name, value } = event.target;
		setForm((currentForm) => ({ ...currentForm, [name]: value }));
	}

	function handleSubmit(event) {
		event.preventDefault();
		if (!form.date || !form.amount || Number(form.amount) <= 0) {
			setMessage("Enter a date and a payment amount greater than zero.");
			return;
		}

		if (editingPaymentId !== null) {
			setPaymentRecords((currentRecords) => currentRecords.map((payment) => (
				payment.id === editingPaymentId ? { ...payment, ...form, childId: Number(selectedChildId) } : payment
			)));
			setMessage(`Payment record for ${selectedChild.name} was updated.`);
		} else {
			setPaymentRecords((currentRecords) => [
				...currentRecords,
				{ id: Date.now(), childId: Number(selectedChildId), ...form },
			]);
			setMessage(`Payment record for ${selectedChild.name} was added.`);
		}

		setEditingPaymentId(null);
		setForm(emptyForm);
	}

	function handleEdit(payment) {
		setEditingPaymentId(payment.id);
		setForm({
			date: payment.date,
			amount: payment.amount,
			method: payment.method,
			status: payment.status,
			notes: payment.notes,
		});
		setMessage("");
	}

	function handleCancelEdit() {
		setEditingPaymentId(null);
		setForm(emptyForm);
	}

	return (
		<main className="staff-page">
			<StaffNavigationBar />
			<header className="staff-header">
				<p className="eyebrow">Smart Children</p>
				<h1 className="admin-main-text">Payments</h1>
				<p>View, add, and update payment records for each child.</p>
			</header>

			{message && <p className="staff-status-message" role="status">{message}</p>}

			<section className="staff-workspace" aria-label="Child payment records">
				<section className="staff-attendance-panel" id="payments">
					<div className="staff-panel-heading">
						<div>
							<p className="eyebrow">Payment records</p>
							<h2>Choose a child</h2>
						</div>
						<span className="queue-count">{childPayments.length}</span>
					</div>

					<div className="staff-action-form">
						<label htmlFor="payment-child">Child
							<select id="payment-child" value={selectedChildId} onChange={handleChildChange}>
								{children.map((child) => <option key={child.id} value={child.id}>{child.name} ({child.group})</option>)}
							</select>
						</label>
					</div>

					<div className="staff-payment-summary">
						<div><span>Child</span><strong>{selectedChild.name}</strong></div>
						<div><span>Paid total</span><strong>${totalPaid.toFixed(2)}</strong></div>
						<div><span>Records</span><strong>{childPayments.length}</strong></div>
					</div>

					<div className="staff-payment-layout">
						<section aria-labelledby="payment-history-heading">
							<div className="staff-panel-heading">
								<div><p className="eyebrow">View records</p><h2 id="payment-history-heading">{selectedChild.name}&apos;s payments</h2></div>
							</div>
							<div className="staff-child-list">
								{childPayments.length === 0 ? <p className="staff-empty-state staff-payment-empty-state">No payment records for this child.</p> : childPayments.map((payment) => (
									<article className="staff-child-card payment-record-card" key={payment.id}>
										<div>
											<h3>${Number(payment.amount).toFixed(2)}</h3>
											<span className={`staff-child-status ${payment.status === "Paid" ? "present" : ""}`}>{payment.status}</span>
										</div>
										<div className="staff-request-details">
											<p><strong>Date:</strong> {payment.date}</p>
											<p><strong>Method:</strong> {payment.method}</p>
											{payment.notes && <p><strong>Notes:</strong> {payment.notes}</p>}
										</div>
										<button className="deny-button" type="button" onClick={() => handleEdit(payment)}>Update record</button>
									</article>
								))}
							</div>
						</section>

						<form className="staff-payment-form" onSubmit={handleSubmit}>
							<div className="staff-panel-heading">
								<div><p className="eyebrow">{editingPaymentId === null ? "Add record" : "Update record"}</p><h2>{editingPaymentId === null ? "New payment" : "Edit payment"}</h2></div>
							</div>
							<div className="staff-form-grid">
								<label className="staff-form-field"><span>Date</span><input name="date" type="date" value={form.date} onChange={handleFormChange} required /></label>
								<label className="staff-form-field"><span>Amount</span><input name="amount" type="number" min="0.01" step="0.01" value={form.amount} onChange={handleFormChange} placeholder="0.00" required /></label>
								<label className="staff-form-field"><span>Payment method</span><select name="method" value={form.method} onChange={handleFormChange}><option>Bank transfer</option><option>Card</option><option>Cash</option><option>Direct debit</option></select></label>
								<label className="staff-form-field"><span>Status</span><select name="status" value={form.status} onChange={handleFormChange}><option>Paid</option><option>Pending</option><option>Overdue</option></select></label>
								<label className="staff-form-field full-width"><span>Notes</span><textarea name="notes" value={form.notes} onChange={handleFormChange} placeholder="Optional payment details" /></label>
							</div>
							<div className="staff-attendance-actions">
								<button className="approve-button" type="submit">{editingPaymentId === null ? "Add payment" : "Save changes"}</button>
								{editingPaymentId !== null && <button className="deny-button" type="button" onClick={handleCancelEdit}>Cancel</button>}
							</div>
						</form>
					</div>
				</section>
			</section>
		</main>
	);
}

export default StaffPaymentsPage;
