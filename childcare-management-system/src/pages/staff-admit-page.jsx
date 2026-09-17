import { useState } from "react";
import StaffNavigationBar from "../components/StaffNavigationBar";
import StaffBackButton from "../components/StaffBackButton";
import { loadStaffRoster, saveStaffRoster } from "../data/staff-roster";

function StaffAdmitPage() {
	const [childName, setChildName] = useState("");
	const [message, setMessage] = useState("");

	function handleSubmit(event) {
		event.preventDefault();
		const trimmedName = childName.trim();
		if (!trimmedName) return;

		const nextRoster = [...loadStaffRoster(), { id: Date.now(), name: trimmedName, authorizedCaretakers: ["Authorized caretaker on file"], status: "Present" }];
		saveStaffRoster(nextRoster);
		setChildName("");
		setMessage(`${trimmedName} was admitted and marked present.`);
	}

	return (
		<main className="staff-page">
			<StaffNavigationBar />
			<header className="staff-header"><StaffBackButton /><p className="eyebrow">Roster</p><h1 className="admin-main-text">Admit a child</h1><p>Add a child to today's present roster.</p></header>
			<section className="staff-task-panel">
				<form className="staff-action-form" onSubmit={handleSubmit}>
					<label htmlFor="child-name">Child name</label>
					<input id="child-name" value={childName} onChange={(event) => setChildName(event.target.value)} placeholder="e.g. Riley Smith" required />
					<button className="login-button" type="submit">Admit child</button>
				</form>
				{message && <p className="staff-status-message" role="status">{message}</p>}
			</section>
		</main>
	);
}

export default StaffAdmitPage;
