import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import CaretakerNavigationBar from "../components/CaretakerNavigationBar";
import LoadState from "../components/LoadState";
import { api } from "../api";
import { getSessionUser, fullName } from "../api/session";
import { balanceOf, formatDueDate, isOverdue, nextDueDate, paymentTotals, splitDateTime } from "../api/records";
import { useApiData } from "../api/useApiData";

const emptyForm = { amount: "", cardName: "", cardNumber: "", expirationDate: "", cvv: "" };

function passesLuhnCheck(cardNumber) {
	if (!/^\d{13,19}$/.test(cardNumber)) return false;
	let sum = 0;
	const doubleDigitAt = cardNumber.length % 2;
	for (let index = 0; index < cardNumber.length; index += 1) {
		let digit = Number(cardNumber[index]);
		if (index % 2 === doubleDigitAt) {
			digit *= 2;
			if (digit > 9) digit -= 9;
		}
		sum += digit;
	}
	return sum % 10 === 0;
}

function isValidExpirationDate(value) {
	if (!/^\d{4}-\d{2}$/.test(value)) return false;
	const [year, month] = value.split("-").map(Number);
	if (month < 1 || month > 12) return false;
	const now = new Date();
	return year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth() + 1);
}

//the caretaker's children, plus their payment records (each record is a bill: amount due / amount paid)
async function loadPayments(user) {
	if (!user?.firstName) return { children: [], payments: [] };
	const children = (await api.children.getByCaretaker(user.firstName, user.lastName)).filter((child) => !child.archivedStatus);
	const payments = (await Promise.all(children.map((child) => api.payments.getByChild(child.firstName, child.lastName)))).flat();
	return { children: children.map((child) => ({ ...child, id: fullName(child), name: fullName(child) })), payments };
}

function billLabel(payment) {
	//kept short so it fits the dropdown; the full details are in the payment history beside it
	const due = payment.dueDate ? ` · due ${splitDateTime(payment.dueDate).date}` : "";
	return `$${balanceOf(payment).toFixed(2)} owed${due}${isOverdue(payment) ? " · overdue" : ""}`;
}

function CaretakerPaymentsPage() {
	const [searchParams] = useSearchParams();
	const user = getSessionUser();
	const { data, isLoading, error, reload } = useApiData(() => loadPayments(user), [user?.username]);
	const primaryChildren = data?.children ?? [];
	const [selectedChildId, setSelectedChildId] = useState(searchParams.get("child"));
	const [selectedBillId, setSelectedBillId] = useState(null);
	const [form, setForm] = useState(emptyForm);
	const [message, setMessage] = useState("");

	const selectedChild = primaryChildren.find((child) => child.id === selectedChildId) || primaryChildren[0];
	const childPayments = selectedChild ? (data?.payments ?? []).filter((payment) => (
		payment.childFirstName === selectedChild.firstName && payment.childLastName === selectedChild.lastName
	)) : [];
	const unpaidBills = childPayments.filter((payment) => balanceOf(payment) > 0);
	//the bill being paid: the one the caretaker picked, or the oldest unpaid one
	const selectedBill = unpaidBills.find((payment) => payment.paymentID === selectedBillId) || unpaidBills[0];
	const { paid: paidTotal, due: balanceDue } = paymentTotals(childPayments);
	const upcomingDueDate = nextDueDate(childPayments);

	function selectChild(childId) {
		setSelectedChildId(childId);
		setSelectedBillId(null);
		setMessage("");
	}

	function handleFormChange(event) {
		const { name, value } = event.target;
		const nextValue = name === "cardNumber"
			? value.replace(/\D/g, "").slice(0, 19)
			: name === "cvv"
				? value.replace(/\D/g, "").slice(0, 4)
				: value;
		setForm((currentForm) => ({ ...currentForm, [name]: nextValue }));
	}

	async function handleSubmit(event) {
		event.preventDefault();
		if (!selectedBill) {
			setMessage("Choose a bill to pay.");
			return;
		}
		if (!form.amount || Number(form.amount) <= 0) {
			setMessage("Enter a payment amount greater than zero.");
			return;
		}
		if (Number(form.amount) > balanceOf(selectedBill)) {
			setMessage(`The payment can't be more than the $${balanceOf(selectedBill).toFixed(2)} still owed on this bill.`);
			return;
		}

		const cardNumber = form.cardNumber;
		if (!form.cardName.trim()) {
			setMessage("Enter the name shown on the card.");
			return;
		}
		if (!passesLuhnCheck(cardNumber)) {
			setMessage("Enter a valid card number with 13 to 19 digits.");
			return;
		}
		const isAmericanExpress = /^3[47]/.test(cardNumber);
		if (!(isAmericanExpress ? /^\d{4}$/ : /^\d{3}$/).test(form.cvv)) {
			setMessage(isAmericanExpress ? "Enter the 4-digit security code." : "Enter the 3-digit security code.");
			return;
		}
		if (!isValidExpirationDate(form.expirationDate)) {
			setMessage("Enter a valid current or future expiration date.");
			return;
		}

		//only the bill and amount are sent; card details are checked here but never stored
		let updatedBill;
		try {
			updatedBill = await api.payments.pay(selectedBill.paymentID, Number(form.amount));
		} catch (payError) {
			setMessage(payError.message);
			return;
		}
		setForm(emptyForm);
		setSelectedBillId(null);
		setMessage(`Payment of $${Number(form.amount).toFixed(2)} for ${selectedChild.name} was recorded. This bill is now ${updatedBill.status.toLowerCase()}.`);
		reload();
	}

	if (isLoading || error) {
		return (
			<main className="staff-page caretaker-page">
				<CaretakerNavigationBar />
				<section className="caretaker-request-panel"><LoadState isLoading={isLoading} error={error} what="payment records" /></section>
			</main>
		);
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
							<button className={`caretaker-child-option ${child.id === selectedChild.id ? "selected" : ""}`} key={child.id} type="button" onClick={() => selectChild(child.id)}>
								<strong>{child.name}</strong><span>Primary caretaker</span>
							</button>
						))}
					</div>
					<div className="caretaker-payment-summary">
						<div><span>Child</span><strong>{selectedChild.name}</strong></div>
						<div><span>Paid total</span><strong>${paidTotal.toFixed(2)}</strong></div>
						<div><span>Balance due</span><strong>${balanceDue.toFixed(2)}</strong></div>
						<div><span>Next due date</span><strong>{upcomingDueDate ? formatDueDate(upcomingDueDate) : "None"}</strong></div>
					</div>
				</section>

				<section className="caretaker-child-panel caretaker-payment-history">
					<p className="eyebrow">View records</p>
					<h2>{selectedChild.name}&apos;s payment history</h2>
					<div className="caretaker-payment-records">
						{childPayments.length === 0 && <p className="empty-queue">No payment records for this child.</p>}
						{childPayments.map((payment) => (
							<article className="caretaker-payment-record" key={payment.paymentID}>
								<div><strong>${payment.amountDue.toFixed(2)}</strong><span className={payment.status === "Paid" ? "payment-status-paid" : "payment-status-pending"}>{payment.status}</span>{isOverdue(payment) && <span className="payment-overdue-label">Overdue</span>}</div>
								<p>Billed {splitDateTime(payment.recordedAt).date} · due {formatDueDate(payment.dueDate)}{payment.paidAt && ` · last paid ${splitDateTime(payment.paidAt).date}`}</p>
								<small>Paid ${payment.amountPaid.toFixed(2)} · Remaining ${balanceOf(payment).toFixed(2)}</small>
								{balanceOf(payment) > 0 && (
									<button className="deny-button" type="button" onClick={() => { setSelectedBillId(payment.paymentID); setMessage(""); }} aria-pressed={selectedBill?.paymentID === payment.paymentID}>
										{selectedBill?.paymentID === payment.paymentID ? "Selected for payment" : "Pay this bill"}
									</button>
								)}
							</article>
						))}
					</div>
				</section>

				<form className="caretaker-child-panel caretaker-make-payment" onSubmit={handleSubmit}>
					<p className="eyebrow">Make a payment</p>
					<h2>Pay for {selectedChild.name}</h2>
					{unpaidBills.length === 0 ? (
						<p className="empty-queue">There are no unpaid bills for this child.</p>
					) : (
						<>
							<label className="staff-form-field"><span>Bill</span>
								<select value={selectedBill?.paymentID ?? ""} onChange={(event) => { setSelectedBillId(Number(event.target.value)); setMessage(""); }} required>
									{unpaidBills.map((payment) => <option key={payment.paymentID} value={payment.paymentID}>{billLabel(payment)}</option>)}
								</select>
							</label>
							<label className="staff-form-field"><span>Amount</span><input name="amount" type="number" min="0.01" step="0.01" max={selectedBill ? balanceOf(selectedBill) : undefined} value={form.amount} onChange={handleFormChange} placeholder="0.00" required /></label>
							<div className="staff-form-field"><span>Payment method</span><div className="locked-caretaker-field" aria-label="Payment method, Credit card"><strong>Credit card</strong><span className="locked-caretaker-badge">Required</span></div></div>
							<label className="staff-form-field"><span>Cardholder name</span><input name="cardName" type="text" value={form.cardName} onChange={handleFormChange} autoComplete="cc-name" required /></label>
							<label className="staff-form-field"><span>Card number</span><input name="cardNumber" type="text" inputMode="numeric" maxLength="19" pattern="[0-9]{13,19}" value={form.cardNumber} onChange={handleFormChange} placeholder="1234567890123456" autoComplete="cc-number" required /></label>
							<div className="caretaker-card-details">
								<label className="staff-form-field"><span>Expiration date</span><input name="expirationDate" type="month" value={form.expirationDate} onChange={handleFormChange} autoComplete="cc-exp" required /></label>
								<label className="staff-form-field"><span>CVV</span><input name="cvv" type="password" inputMode="numeric" maxLength="4" pattern="[0-9]{3,4}" value={form.cvv} onChange={handleFormChange} autoComplete="cc-csc" required /></label>
							</div>
							<button className="approve-button" type="submit">Submit payment</button>
						</>
					)}
				</form>
			</section>
		</main>
	);
}

export default CaretakerPaymentsPage;
