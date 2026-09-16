import { useState } from "react";
import StaffNavigationBar from "../components/StaffNavigationBar";
import { loadStaffRoster, saveStaffRoster } from "../data/staff-roster";

function StaffAttendancePage() {
	const [children, setChildren] = useState(loadStaffRoster);
	const [message, setMessage] = useState("");

	function handleAttendance(childId, action, caretaker) {
		const child = children.find((currentChild) => currentChild.id === childId);
		if (!child || !child.authorizedCaretakers.includes(caretaker)) {
			setMessage("Select an authorized caretaker before confirming attendance.");
			return;
		}

		const status = action === "drop-off" ? "Present" : "Checked out";
		const nextRoster = children.map((currentChild) => currentChild.id === childId ? { ...currentChild, status } : currentChild);
		setChildren(nextRoster);
		saveStaffRoster(nextRoster);
		setMessage(`${caretaker} was verified for ${action} of ${child.name}.`);
	}

	return (
		<main className="staff-page">
			<StaffNavigationBar />
			<header className="staff-header"><p className="eyebrow">Verified handoffs</p><h1 className="admin-main-text">Drop-off and pick-up</h1><p>Verify attendance with an authorized caretaker.</p></header>
			{message && <p className="staff-status-message" role="status">{message}</p>}
			<section className="staff-task-panel staff-attendance-panel">
				<div className="staff-child-list">
					{children.map((child) => (
						<article className="staff-child-card" key={child.id}>
							<div><h3>{child.name}</h3><span className={`staff-child-status ${child.status === "Present" ? "present" : ""}`}>{child.status}</span></div>
							<label>Authorized caretaker<select defaultValue=""><option value="">Select caretaker</option>{child.authorizedCaretakers.map((caretaker) => <option key={caretaker}>{caretaker}</option>)}</select></label>
							<div className="staff-attendance-actions"><button className="approve-button" type="button" onClick={(event) => handleAttendance(child.id, "drop-off", event.currentTarget.closest("article").querySelector("select").value)}>Verify drop-off</button><button className="deny-button" type="button" onClick={(event) => handleAttendance(child.id, "pick-up", event.currentTarget.closest("article").querySelector("select").value)}>Verify pick-up</button></div>
						</article>
					))}
				</div>
			</section>
		</main>
	);
}

export default StaffAttendancePage;
