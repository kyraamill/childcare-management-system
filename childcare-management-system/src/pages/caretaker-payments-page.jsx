import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import CaretakerNavigationBar from "../components/CaretakerNavigationBar";

const children = [
	{ id: 1, name: "Avery Johnson", primaryCaretaker: "Jane Doe", monthlyDue: 850 },
	{ id: 2, name: "Jordan Williams", primaryCaretaker: "Tanya Williams", monthlyDue: 850 },
	{ id: 3, name: "Sofia Martinez", primaryCaretaker: "Jane Doe", monthlyDue: 850 },
];

const initialPaymentRecords = [
	{ id: 1, childId: 1, date: "2026-09-01", amount: "850.00", method: "Bank transfer", status: "Paid", notes: "September childcare fees" },
	{ id: 2, childId: 1, date: "2026-09-10", amount: "45.00", method: "Cash", status: "Pending", notes: "Late pick-up fee" },
	{ id: 3, childId: 3, date: "2026-09-02", amount: "850.00", method: "Card", status: "Paid", notes: "September childcare fees" },
];

function CaretakerPaymentsPage() {
	const [searchParams] = useSearchParams();
	const caretakerName = sessionStorage.getItem("caretakerDisplayName") || "Jane Doe";
	const [paymentRecords, setPaymentRecords] = useState(initialPaymentRecords);
	const [selectedChildId, setSelectedChildId] = useState(() => {
		const requestedChild = children.find((child) => child.name === searchParams.get("child"));
		return requestedChild?.id || children[0].id;
	});
	const [form, setForm] = useState({
		amount: "",
		cardName: "",
		cardNumber: "",
		expirationDate: "",
		cvv: "",
		notes: "",
	});
	const [message, setMessage] = useState("");

	const primaryChildren = children.filter((child) => child.primaryCaretaker.toLowerCase() === caretakerName.trim().toLowerCase());
	const selectedChild = primaryChildren.find((child) => child.id === selectedChildId) || primaryChildren[0];
	const childPayments = selectedChild ? paymentRecords.filter((payment) => payment.childId === selectedChild.id) : [];
	const paidTotal = childPayments.filter((payment) => payment.status === "Paid").reduce((total, payment) => total + Number(payment.amount), 0);
	const balanceDue = selectedChild ? Math.max(selectedChild.monthlyDue - paidTotal, 0) : 0;

	function handleFormChange(event) {
		const { name, value } = event.target;
		const nextValue = name === "cardNumber"
			? value.replace(/\D/g, "").replace(/^0+/, "").slice(0, 16)
			: name === "cvv"
				? value.replace(/\D/g, "").slice(0, 3)
				: value;
		setForm((currentForm) => ({ ...currentForm, [name]: nextValue }));
	}

	function handleSubmit(event) {
		event.preventDefault();
		if (!form.amount || Number(form.amount) <= 0) {
			setMessage("Enter a payment amount greater than zero.");
			return;
		}

		const cardNumber = form.cardNumber;
		if (!form.cardName.trim() || !/^[1-9]\d{15}$/.test(cardNumber)) {
			setMessage("Enter the cardholder name and a 16-digit card number that does not start with 0.");
			return;
		}
		if (!/^\d{3}$/.test(form.cvv)) {
			setMessage("Enter a valid 3-digit CVV.");
			return;
		}
		if (!form.expirationDate || new Date(`${form.expirationDate}-01T00:00:00`) < new Date(new Date().toISOString().slice(0, 7) + "-01T00:00:00")) {
			setMessage("Enter a valid current or future expiration date.");
			return;
		}

		setPaymentRecords((currentRecords) => [
			...currentRecords,
			{
				id: Date.now(),
				childId: selectedChild.id,
				date: new Date().toISOString().slice(0, 10),
				amount: form.amount,
				method: "Credit card",
				status: "Paid",
				notes: form.notes || `Caretaker payment by ${form.cardName.trim()} (card ending ${cardNumber.slice(-4)})`,
			},
		]);
		setForm({ amount: "", cardName: "", cardNumber: "", expirationDate: "", cvv: "", notes: "" });
		setMessage(`Payment for ${selectedChild.name} was recorded.`);
	}

	if (!selectedChild) {
		return (
			<main className="staff-page caretaker-page">
				<CaretakerNavigationBar />
				<section className="caretaker-request-panel caretaker-access-denied" aria-labelledby="payment-access-title">
					<p className="eyebrow">Payment access</p>
					<h1 id="payment-access-title">Primary caretaker access required</h1>
					<p>Only a child&apos;s primary caretaker can view payment records or make payments.</p>
				</section>
			</main>
		);
	}

	return (
		<main className="staff-page caretaker-page">
			<CaretakerNavigationBar />
			<header className="staff-header">
				<p className="eyebrow">Primary caretaker payments</p>
				<h1 className="admin-main-text">Payment records</h1>
				<p>Review payment history and make a payment for a child assigned to your caretaker account.</p>
			</header>

			{message && <p className="staff-status-message" role="status">{message}</p>}

			<section className="caretaker-payment-page-workspace" aria-label="Caretaker payment records">
				<section className="caretaker-child-panel">
					<div className="staff-panel-heading">
						<div><p className="eyebrow">Your primary caretaker profiles</p><h2>Choose a child</h2></div>
					</div>
					<div className="caretaker-child-selector" role="list" aria-label="Primary caretaker children">
						{primaryChildren.map((child) => (
							<button className={`caretaker-child-option ${child.id === selectedChild.id ? "selected" : ""}`} key={child.id} type="button" onClick={() => { setSelectedChildId(child.id); setMessage(""); }}>
								<strong>{child.name}</strong><span>Primary caretaker</span>
							</button>
						))}
					</div>
					<div className="caretaker-payment-summary">
						<div><span>Child</span><strong>{selectedChild.name}</strong></div>
						<div><span>Paid total</span><strong>${paidTotal.toFixed(2)}</strong></div>
						<div><span>Balance due</span><strong>${balanceDue.toFixed(2)}</strong></div>
					</div>
				</section>

				<section className="caretaker-child-panel caretaker-payment-history">
					<p className="eyebrow">View records</p>
					<h2>{selectedChild.name}&apos;s payment history</h2>
					<div className="caretaker-payment-records">
						{childPayments.map((payment) => (
							<article className="caretaker-payment-record" key={payment.id}>
								<div><strong>${Number(payment.amount).toFixed(2)}</strong><span className={payment.status === "Paid" ? "payment-status-paid" : "payment-status-pending"}>{payment.status}</span></div>
								<p>{payment.date} · {payment.method}</p>
								{payment.notes && <small>{payment.notes}</small>}
							</article>
						))}
					</div>
				</section>

				<form className="caretaker-child-panel caretaker-make-payment" onSubmit={handleSubmit}>
					<p className="eyebrow">Make a payment</p>
					<h2>Pay for {selectedChild.name}</h2>
					<label className="staff-form-field"><span>Amount</span><input name="amount" type="number" min="0.01" step="0.01" value={form.amount} onChange={handleFormChange} placeholder="0.00" required /></label>
					<div className="staff-form-field"><span>Payment method</span><div className="locked-caretaker-field" aria-label="Payment method, Credit card"><strong>Credit card</strong><span className="locked-caretaker-badge">Required</span></div></div>
					<label className="staff-form-field"><span>Cardholder name</span><input name="cardName" type="text" value={form.cardName} onChange={handleFormChange} autoComplete="cc-name" required /></label>
					<label className="staff-form-field"><span>Card number</span><input name="cardNumber" type="text" inputMode="numeric" maxLength="16" pattern="[1-9][0-9]{15}" value={form.cardNumber} onChange={handleFormChange} placeholder="1234567890123456" autoComplete="cc-number" required /></label>
					<div className="caretaker-card-details">
						<label className="staff-form-field"><span>Expiration date</span><input name="expirationDate" type="month" value={form.expirationDate} onChange={handleFormChange} autoComplete="cc-exp" required /></label>
						<label className="staff-form-field"><span>CVV</span><input name="cvv" type="password" inputMode="numeric" maxLength="3" pattern="[0-9]{3}" value={form.cvv} onChange={handleFormChange} autoComplete="cc-csc" required /></label>
					</div>
					<label className="staff-form-field"><span>Notes</span><textarea name="notes" value={form.notes} onChange={handleFormChange} placeholder="Optional payment details" /></label>
					<button className="approve-button" type="submit">Submit payment</button>
				</form>
			</section>
		</main>
	);
}

export default CaretakerPaymentsPage;
