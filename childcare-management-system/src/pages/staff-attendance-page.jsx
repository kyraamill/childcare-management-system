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

function StaffAttendancePage() {
	const [children, setChildren] = useState(initialChildren);
	const [attendanceMessage, setAttendanceMessage] = useState("");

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
				<h1 className="admin-main-text">Attendance</h1>
				<p>Verify each child’s check-in and check-out with an authorized caretaker.</p>
			</header>

			{attendanceMessage && <p className="staff-status-message" role="status">{attendanceMessage}</p>}

			<section className="staff-workspace" aria-label="Attendance roster">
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

export default StaffAttendancePage;
