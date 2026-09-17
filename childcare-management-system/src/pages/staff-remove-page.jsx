import { useState } from "react";
import StaffNavigationBar from "../components/StaffNavigationBar";
import StaffBackButton from "../components/StaffBackButton";
import { loadStaffRoster, saveStaffRoster } from "../data/staff-roster";

function StaffRemovePage() {
	const [children, setChildren] = useState(loadStaffRoster);
	const [removeId, setRemoveId] = useState("");
	const [message, setMessage] = useState("");

	function handleSubmit(event) {
		event.preventDefault();
		const child = children.find((currentChild) => currentChild.id === Number(removeId));
		if (!child) return;

		const nextRoster = children.filter((currentChild) => currentChild.id !== child.id);
		setChildren(nextRoster);
		saveStaffRoster(nextRoster);
		setRemoveId("");
		setMessage(`${child.name} was removed from today's roster.`);
	}

	return (
		<main className="staff-page">
			<StaffNavigationBar />
			<header className="staff-header"><StaffBackButton /><p className="eyebrow">Roster</p><h1 className="admin-main-text">Remove a child</h1><p>Remove a child from today's roster.</p></header>
			<section className="staff-task-panel">
				<form className="staff-action-form" onSubmit={handleSubmit}>
					<label htmlFor="remove-child">Child</label>
					<select id="remove-child" value={removeId} onChange={(event) => setRemoveId(event.target.value)} required><option value="">Select a child</option>{children.map((child) => <option key={child.id} value={child.id}>{child.name}</option>)}</select>
					<button className="deny-button" type="submit">Remove child</button>
				</form>
				{message && <p className="staff-status-message" role="status">{message}</p>}
			</section>
		</main>
	);
}

export default StaffRemovePage;
