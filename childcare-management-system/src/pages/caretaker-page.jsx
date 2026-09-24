import CaretakerNavigationBar from "../components/CaretakerNavigationBar";
import { useNavigate } from "react-router-dom";

const child = {
	name: "Avery Johnson",
	group: "Sunflowers",
	dateOfBirth: "2019-03-14",
	attendance: "Present",
	authorizedCaretakers: ["Maria Johnson", "David Johnson"],
	paidTotal: 850,
	balanceDue: 45,
	dueDate: "September 30, 2026",
	primaryCaretaker: "Jane Doe",
};

function CaretakerPage() {
	const navigate = useNavigate();
	const caretakerName = sessionStorage.getItem("caretakerDisplayName") || "Jane Doe";
	const isPrimaryCaretaker = caretakerName.trim().toLowerCase() === child.primaryCaretaker.toLowerCase();

	return (
		<main className="staff-page caretaker-page">
			<CaretakerNavigationBar />
			<header className="staff-header">
				<p className="eyebrow">Smart Children</p>
				<h1 className="admin-main-text">Caretaker home</h1>
				<p>View your child&apos;s care information, attendance, and payment details.</p>
			</header>

			<section className="caretaker-workspace" aria-label="Caretaker child information">
				<section className="caretaker-child-panel">
					<p className="eyebrow">Child profile</p>
					<h2>{child.name}</h2>
					<div className="caretaker-details">
						<div><span>Group</span><strong>{child.group}</strong></div>
						<div><span>Date of birth</span><strong>{child.dateOfBirth}</strong></div>
						<div><span>Attendance</span><strong>{child.attendance}</strong></div>
					</div>
				</section>

				<section className="caretaker-child-panel">
					<p className="eyebrow">Authorized caretakers</p>
					<h2>Approved pickup contacts</h2>
					<ul className="caretaker-contact-list">
						{child.authorizedCaretakers.map((caretaker) => <li key={caretaker}>{caretaker}</li>)}
					</ul>
				</section>

				<section className="caretaker-child-panel caretaker-payment-panel">
					<div className="staff-panel-heading">
						<div><p className="eyebrow">Payment overview</p><h2>Current account</h2></div>
					</div>
					<div className="caretaker-payment-summary">
						<div><span>Paid total</span><strong>${child.paidTotal.toFixed(2)}</strong></div>
						<div><span>Balance due</span><strong>${child.balanceDue.toFixed(2)}</strong></div>
						<div><span>Due date</span><strong>{child.dueDate}</strong></div>
					</div>
					<div className="caretaker-payment-actions">
						{isPrimaryCaretaker ? (
							<>
								<button className="approve-button" type="button" onClick={() => navigate("/caretaker/payments")}>View payment records</button>
								<button className="login-button" type="button" onClick={() => navigate("/caretaker/payments?mode=make")}>Make a payment</button>
							</>
						) : <p className="caretaker-access-note">Primary caretaker access is required to view or make payments.</p>}
					</div>
				</section>
			</section>
		</main>
	);
}

export default CaretakerPage;
