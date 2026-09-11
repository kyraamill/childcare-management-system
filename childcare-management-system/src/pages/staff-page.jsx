import { useState } from "react";
import StaffNavigationBar from "../components/StaffNavigationBar";

const initialChildren = [
	{
		id: 1,
		name: "Avery Johnson",
		authorizedCaretakers: ["Maria Johnson", "David Johnson"],
		status: "Not checked in",
	},
	{
		id: 2,
		name: "Jordan Williams",
		authorizedCaretakers: ["Tanya Williams"],
		status: "Present",
	},
];

function StaffPage() {
	const [children, setChildren] = useState(initialChildren);
	const [childName, setChildName] = useState("");
	const [removeId, setRemoveId] = useState("");
	const [attendanceMessage, setAttendanceMessage] = useState("");
	const [admissionMessage, setAdmissionMessage] = useState("");

	function handleAdmit(event) {
		event.preventDefault();
		const trimmedName = childName.trim();
		if (!trimmedName) return;

		setChildren((currentChildren) => [
			...currentChildren,
			{ id: Date.now(), name: trimmedName, authorizedCaretakers: ["Authorized caretaker on file"], status: "Present" },
		]);
		setChildName("");
		setAdmissionMessage(`${trimmedName} was admitted and marked present.`);
	}

	function handleRemove(event) {
		event.preventDefault();
		const child = children.find((currentChild) => currentChild.id === Number(removeId));
		if (!child) return;

		setChildren((currentChildren) => currentChildren.filter((currentChild) => currentChild.id !== child.id));
		setRemoveId("");
		setAdmissionMessage(`${child.name} was removed from today's roster.`);
	}

	function handleAttendance(childId, action, caretaker) {
		const child = children.find((currentChild) => currentChild.id === childId);
		if (!child || !child.authorizedCaretakers.includes(caretaker)) {
			setAttendanceMessage("Select an authorized caretaker before confirming attendance.");
			return;
		}

		const status = action === "drop-off" ? "Present" : "Checked out";
		setChildren((currentChildren) => currentChildren.map((currentChild) => (
			currentChild.id === childId ? { ...currentChild, status } : currentChild
		)));
		setAttendanceMessage(`${caretaker} was verified for ${action} of ${child.name}.`);
	}

	return (
		<main className="staff-page">
			<StaffNavigationBar />
			<header className="staff-header">
				<p className="eyebrow">Smart Children</p>
				<h1 className="admin-main-text">Staff dashboard</h1>
				<p>Manage the daily roster and verify every authorized handoff.</p>
			</header>

			{(admissionMessage || attendanceMessage) && <p className="staff-status-message" role="status">{attendanceMessage || admissionMessage}</p>}

			<section className="staff-workspace" aria-label="Staff child management">
				<section className="staff-action-panel">
					<p className="eyebrow">Roster</p>
					<h2>Admit a child</h2>
					<p>Add a child to today's present roster.</p>
					<form className="staff-action-form" onSubmit={handleAdmit}>
						<label htmlFor="child-name">Child name</label>
						<input id="child-name" value={childName} onChange={(event) => setChildName(event.target.value)} placeholder="e.g. Riley Smith" required />
						<button className="login-button" type="submit">Admit child</button>
					</form>
				</section>

				<section className="staff-action-panel">
					<p className="eyebrow">Roster</p>
					<h2>Remove a child</h2>
					<p>Remove a child from today's roster.</p>
					<form className="staff-action-form" onSubmit={handleRemove}>
						<label htmlFor="remove-child">Child</label>
						<select id="remove-child" value={removeId} onChange={(event) => setRemoveId(event.target.value)} required>
							<option value="">Select a child</option>
							{children.map((child) => <option key={child.id} value={child.id}>{child.name}</option>)}
						</select>
						<button className="deny-button" type="submit">Remove child</button>
					</form>
				</section>

				<section className="staff-attendance-panel" id="attendance">
					<div className="staff-panel-heading">
						<div>
							<p className="eyebrow">Verified handoffs</p>
							<h2>Drop-off and pick-up</h2>
						</div>
						<span className="queue-count">{children.length}</span>
					</div>
					<div className="staff-child-list">
						{children.map((child) => (
							<article className="staff-child-card" key={child.id}>
								<div>
									<h3>{child.name}</h3>
									<span className={`staff-child-status ${child.status === "Present" ? "present" : ""}`}>{child.status}</span>
								</div>
								<label>Authorized caretaker
									<select defaultValue="">
										<option value="">Select caretaker</option>
										{child.authorizedCaretakers.map((caretaker) => <option key={caretaker}>{caretaker}</option>)}
									</select>
								</label>
								<div className="staff-attendance-actions">
									<button className="approve-button" type="button" onClick={(event) => handleAttendance(child.id, "drop-off", event.currentTarget.closest("article").querySelector("select").value)}>Verify drop-off</button>
									<button className="deny-button" type="button" onClick={(event) => handleAttendance(child.id, "pick-up", event.currentTarget.closest("article").querySelector("select").value)}>Verify pick-up</button>
								</div>
							</article>
						))}
					</div>
				</section>
			</section>
		</main>
	);
}

export default StaffPage;