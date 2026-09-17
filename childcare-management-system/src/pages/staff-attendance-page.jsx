import { useState } from "react";
import StaffNavigationBar from "../components/StaffNavigationBar";
import { loadStaffRoster, saveStaffRoster } from "../data/staff-roster";

const attendanceRecords = [
	{ date: "2026-09-15", time: "08:15", child: "Avery Johnson", group: "Sunflowers", action: "Dropped off", caretaker: "Maria Johnson" },
	{ date: "2026-09-15", time: "17:40", child: "Jordan Williams", group: "Bluebirds", action: "Picked up", caretaker: "Tanya Williams" },
	{ date: "2026-09-14", time: "08:30", child: "Avery Johnson", group: "Sunflowers", action: "Dropped off", caretaker: "David Johnson" },
	{ date: "2026-09-14", time: "16:55", child: "Sofia Martinez", group: "Sunflowers", action: "Picked up", caretaker: "Luis Martinez" },
];

function StaffAttendancePage() {
	const [children, setChildren] = useState(loadStaffRoster);
	const [message, setMessage] = useState("");
	const [activeView, setActiveView] = useState("today");
	const [historyDate, setHistoryDate] = useState("");
	const [historyChild, setHistoryChild] = useState("");

	function handleAttendance(childId, action, caretaker, date, time) {
		const child = children.find((currentChild) => currentChild.id === childId);
		if (!child || !child.authorizedCaretakers.includes(caretaker)) {
			setMessage("Select an authorized caretaker before confirming attendance.");
			return;
		}
		if (!date || !time) {
			setMessage("Select both a date and time before confirming attendance.");
			return;
		}

		const status = action === "drop-off" ? "Present" : "Checked out";
		const nextRoster = children.map((currentChild) => (
			currentChild.id === childId ? { ...currentChild, status } : currentChild
		));
		setChildren(nextRoster);
		saveStaffRoster(nextRoster);
		setMessage(`${caretaker} was verified for ${action} of ${child.name} on ${date} at ${time}.`);
	}

	const filteredRecords = attendanceRecords.filter((record) => {
		const matchesDate = historyDate ? record.date === historyDate : true;
		const matchesChild = historyChild
			? record.child.toLowerCase().includes(historyChild.trim().toLowerCase())
			: true;
		return matchesDate && matchesChild;
	});

	return (
		<main className="staff-page">
			<StaffNavigationBar />
			<header className="staff-header">
				<p className="eyebrow">Smart Children</p>
				<h1 className="admin-main-text">Attendance</h1>
				<p>Review daily attendance, verify check-ins, and look up prior records.</p>
			</header>

			{message && <p className="staff-status-message" role="status">{message}</p>}

			<section className="staff-workspace" aria-label="Attendance options">
				<section className="staff-attendance-panel" id="attendance">
					<div className="staff-panel-heading">
						<div>
							<p className="eyebrow">Attendance options</p>
							<h2>Choose a task</h2>
						</div>
					</div>
					<div className="staff-attendance-actions" style={{ marginTop: "18px", marginBottom: "18px" }}>
						<button className="approve-button" type="button" onClick={() => setActiveView("today")}>Mark attendance</button>
						<button className="deny-button" type="button" onClick={() => setActiveView("history")}>View attendance records</button>
					</div>

					{activeView === "today" && (
						<div>
							<div className="staff-panel-heading" style={{ marginBottom: "18px" }}>
								<div>
									<p className="eyebrow">Today&apos;s attendance</p>
									<h2>Mark attendance</h2>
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
										{child.group && <p><strong>Group:</strong> {child.group}</p>}
										<label>Authorized caretaker
											<select defaultValue="">
												<option value="">Select caretaker</option>
												{child.authorizedCaretakers.map((caretaker) => <option key={caretaker}>{caretaker}</option>)}
											</select>
										</label>
										<div className="staff-form-grid" style={{ marginTop: "12px" }}>
											<div className="staff-form-field"><span>Date</span><input type="date" defaultValue={new Date().toISOString().slice(0, 10)} /></div>
											<div className="staff-form-field"><span>Time</span><input type="time" defaultValue="08:00" /></div>
										</div>
										<div className="staff-attendance-actions">
											<button className="approve-button" type="button" onClick={(event) => {
												const article = event.currentTarget.closest("article");
												handleAttendance(child.id, "drop-off", article.querySelector("select").value, article.querySelectorAll("input")[0].value, article.querySelectorAll("input")[1].value);
											}}>Verify drop-off</button>
											<button className="deny-button" type="button" onClick={(event) => {
												const article = event.currentTarget.closest("article");
												handleAttendance(child.id, "pick-up", article.querySelector("select").value, article.querySelectorAll("input")[0].value, article.querySelectorAll("input")[1].value);
											}}>Verify pick-up</button>
										</div>
									</article>
								))}
							</div>
						</div>
					)}

					{activeView === "history" && (
						<div>
							<div className="staff-panel-heading" style={{ marginBottom: "18px" }}>
								<div><p className="eyebrow">Historical records</p><h2>View attendance records</h2></div>
							</div>
							<div className="staff-action-form" style={{ marginTop: "0" }}>
								<div className="staff-form-grid">
									<div className="staff-form-field"><span>Filter by date</span><input type="date" value={historyDate} onChange={(event) => setHistoryDate(event.target.value)} /></div>
									<div className="staff-form-field"><span>Filter by child</span><input type="text" value={historyChild} onChange={(event) => setHistoryChild(event.target.value)} placeholder="e.g. Avery or Williams" /></div>
								</div>
							</div>
							<div className="staff-child-list" style={{ marginTop: "18px" }}>
								{filteredRecords.length > 0 ? filteredRecords.map((record) => (
									<article className="staff-child-card" key={`${record.date}-${record.time}-${record.child}`}>
										<div><h3>{record.child}</h3><span className={`staff-child-status ${record.action === "Dropped off" ? "present" : ""}`}>{record.action}</span></div>
										<div className="staff-request-details"><p><strong>Date:</strong> {record.date}</p><p><strong>Time:</strong> {record.time}</p><p><strong>Group:</strong> {record.group}</p><p><strong>Caretaker:</strong> {record.caretaker}</p></div>
									</article>
								)) : <p className="empty-queue">No attendance records match your selected date or child.</p>}
							</div>
						</div>
					)}
				</section>
			</section>
		</main>
	);
}

export default StaffAttendancePage;
