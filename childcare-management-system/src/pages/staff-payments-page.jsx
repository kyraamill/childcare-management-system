import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import StaffNavigationBar from "../components/StaffNavigationBar";
import StaffBackButton from "../components/StaffBackButton";
import { formatChildGroup } from "../data/child-groups";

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
	{ id: 1, name: "Avery Johnson", dateOfBirth: "2019-03-14", group: "Bluebirds", monthlyDue: 850 },
	{ id: 2, name: "Jordan Williams", dateOfBirth: "2018-08-02", group: "Bluebirds", monthlyDue: 850 },
	{ id: 3, name: "Sofia Martinez", dateOfBirth: "2021-11-25", group: "Sunflowers", monthlyDue: 850 },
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
	const [childSearch, setChildSearch] = useState("");
	const [isChildPickerOpen, setIsChildPickerOpen] = useState(false);

	const selectedChild = children.find((child) => child.id === Number(selectedChildId));
	const filteredChildren = children.filter((child) => {
		const searchValue = childSearch.trim().toLowerCase();
		return !searchValue || `${child.name} ${child.group}`.toLowerCase().includes(searchValue);
	});
	const childPayments = paymentRecords.filter((payment) => payment.childId === Number(selectedChildId));
	const totalPaid = childPayments
		.filter((payment) => payment.status === "Paid")
		.reduce((total, payment) => total + Number(payment.amount), 0);
	const pendingDue = childPayments
		.filter((payment) => payment.status === "Pending" || payment.status === "Overdue")
		.reduce((total, payment) => total + Number(payment.amount), 0);
	const balanceDue = Math.max(selectedChild.monthlyDue - totalPaid, 0) + pendingDue;
	const currentDate = new Date();
	const dueDate = new Intl.DateTimeFormat("en-US", {
		month: "long",
		day: "numeric",
		year: "numeric",
	}).format(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0));

	function handleChildChange(childId) {
		setSelectedChildId(childId);
		setEditingPaymentId(null);
		setForm(emptyForm);
		setMessage("");
		setChildSearch("");
		setIsChildPickerOpen(false);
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
				<StaffBackButton />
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
						<span className="staff-form-field-label">Child</span>
						<div className="child-picker">
							<button
								className="child-picker-trigger"
								type="button"
								aria-haspopup="listbox"
								aria-expanded={isChildPickerOpen}
								onClick={() => setIsChildPickerOpen((isOpen) => !isOpen)}
							>
									{selectedChild.name} ({formatChildGroup(selectedChild)})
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
										placeholder="Search by child or group"
										autoFocus
									/>
									<div role="listbox" aria-label="Children">
										{filteredChildren.length > 0 ? filteredChildren.map((child) => (
											<button
												className={`child-picker-option ${child.id === Number(selectedChildId) ? "selected" : ""}`}
												key={child.id}
												type="button"
												role="option"
												aria-selected={child.id === Number(selectedChildId)}
												onClick={() => handleChildChange(child.id)}
											>
															{child.name} ({formatChildGroup(child)})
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
						<div><span>Due date</span><strong>{dueDate}</strong></div>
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
								<label className="staff-form-field"><span>Payment method</span><select name="method" value={form.method} onChange={handleFormChange}><option>Bank transfer</option><option>Card</option><option>Cash</option><option>Check</option><option>Direct debit</option></select></label>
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
