import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import StaffNavigationBar from "../components/StaffNavigationBar";
import StaffBackButton from "../components/StaffBackButton";
import LoadState from "../components/LoadState";
import { api } from "../api";
import { getSessionUser } from "../api/session";
import { attendanceEvents, loadAllChildren, todayISO } from "../api/records";
import { useApiData } from "../api/useApiData";
import { formatChildGroup } from "../data/child-groups";

//active children (with authorized caretakers and today's status) plus every attendance record
async function loadAttendancePage() {
	const [{ children }, records] = await Promise.all([loadAllChildren(), api.attendance.getAll()]);
	return { children, events: attendanceEvents(records) };
}

function StaffAttendancePage() {
	const [searchParams] = useSearchParams();
	const requestedChildName = searchParams.get("child") || "";
	const { data, isLoading, error, reload } = useApiData(loadAttendancePage, []);
	const children = data?.children ?? [];
	const [message, setMessage] = useState("");
	const [activeView, setActiveView] = useState(requestedChildName ? "history" : "today");
	const [historyDate, setHistoryDate] = useState("");
	const [historyChild, setHistoryChild] = useState(requestedChildName);
	const [historyPage, setHistoryPage] = useState(0);
	const [selectedChildId, setSelectedChildId] = useState("");
	const [childSearch, setChildSearch] = useState("");
	const [isChildPickerOpen, setIsChildPickerOpen] = useState(false);
	const [verification, setVerification] = useState({ caretaker: "", date: todayISO(), time: "08:00" });
	const [isSaving, setIsSaving] = useState(false);
	const selectedChild = children.find((child) => child.id === selectedChildId);
	const filteredChildren = children.filter((child) => (
		child.name.toLowerCase().includes(childSearch.trim().toLowerCase())
	));

	function selectChild(childId) {
		setSelectedChildId(childId);
		setChildSearch("");
		setIsChildPickerOpen(false);
		setVerification((current) => ({ ...current, caretaker: "" }));
	}

	//drop-off creates an attendance record; pick-up completes the child's open record from today
	async function handleAttendance(action) {
		const { caretaker, date, time } = verification;
		if (!selectedChild || !selectedChild.authorizedCaretakers.includes(caretaker)) {
			setMessage("Select an authorized caretaker before confirming attendance.");
			return;
		}
		if (!date || !time) {
			setMessage("Select both a date and time before confirming attendance.");
			return;
		}
		const [caretakerFirstName, ...rest] = caretaker.split(" ");
		const caretakerLastName = rest.join(" ");
		const when = `${date}T${time}`;

		setIsSaving(true);
		try {
			if (action === "drop-off") {
				if (selectedChild.openAttendance) {
					setMessage(`${selectedChild.name} is already checked in. Verify a pick-up first.`);
					return;
				}
				await api.attendance.dropOff({
					childFirstName: selectedChild.firstName,
					childLastName: selectedChild.lastName,
					dropOffFirstName: caretakerFirstName,
					dropOffLastName: caretakerLastName,
					dropOffTime: when,
					staffUsername: getSessionUser()?.username,
				});
			} else {
				if (!selectedChild.openAttendance) {
					setMessage(`${selectedChild.name} hasn't been dropped off today, so there is nothing to pick up.`);
					return;
				}
				await api.attendance.pickUp({
					attendanceID: selectedChild.openAttendance.attendanceID,
					pickUpFirstName: caretakerFirstName,
					pickUpLastName: caretakerLastName,
					pickUpTime: when,
				});
			}
			setMessage(`${caretaker} was verified for ${action} of ${selectedChild.name} on ${date} at ${time}.`);
			reload();
		} catch (saveError) {
			setMessage(`Could not record the ${action}: ${saveError.message}`);
		} finally {
			setIsSaving(false);
		}
	}

	const filteredRecords = (data?.events ?? []).filter((record) => {
		const matchesDate = historyDate ? record.date === historyDate : true;
		const matchesChild = historyChild
			? record.childName.toLowerCase().includes(historyChild.trim().toLowerCase())
			: true;
		return matchesDate && matchesChild;
	});
	const recordsPerPage = 10;
	const historyPageCount = Math.ceil(filteredRecords.length / recordsPerPage);
	const visibleRecords = filteredRecords.slice(
		historyPage * recordsPerPage,
		(historyPage + 1) * recordsPerPage,
	);
	const firstVisibleRecord = historyPage * recordsPerPage + 1;
	const lastVisibleRecord = Math.min((historyPage + 1) * recordsPerPage, filteredRecords.length);
	const childByName = Object.fromEntries(children.map((child) => [child.name, child]));

	return (
		<main className="staff-page">
			<StaffNavigationBar />
			<header className="staff-header">
				<StaffBackButton />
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

					<LoadState isLoading={isLoading} error={error} what="attendance" />

					{!isLoading && !error && activeView === "today" && (
						<div>
							<div className="staff-panel-heading" style={{ marginBottom: "18px" }}>
								<div>
									<p className="eyebrow">Today&apos;s attendance</p>
									<h2>Mark attendance</h2>
								</div>
								<span className="queue-count">{children.length}</span>
							</div>
							<div className="staff-action-form" style={{ marginTop: "0" }}>
								<label className="staff-form-field">
									<span>Choose a child to verify</span>
									<div className="child-picker">
										<button
											className="child-picker-trigger"
											type="button"
											aria-haspopup="listbox"
											aria-expanded={isChildPickerOpen}
											onClick={() => setIsChildPickerOpen((isOpen) => !isOpen)}
										>
											{selectedChild ? selectedChild.name : "Select child"}
											<span aria-hidden="true">{isChildPickerOpen ? "^" : "v"}</span>
										</button>
										{isChildPickerOpen && (
											<div className="child-picker-menu">
												<input
													className="child-picker-search"
													id="attendance-child-search"
													type="search"
													value={childSearch}
													onChange={(event) => setChildSearch(event.target.value)}
													placeholder="Search by child name"
													autoFocus
												/>
												<div role="listbox" aria-label="Children to verify">
													{filteredChildren.length > 0 ? filteredChildren.map((child) => (
														<button
															className={`child-picker-option ${child.id === selectedChildId ? "selected" : ""}`}
															key={child.id}
															type="button"
															role="option"
															aria-selected={child.id === selectedChildId}
															onClick={() => selectChild(child.id)}
														>
															{child.name}
														</button>
													)) : <p className="child-picker-empty">No children found.</p>}
												</div>
											</div>
										)}
									</div>
								</label>
							</div>
							{selectedChild ? (
							<div className="staff-child-list">
								<article className="staff-child-card staff-attendance-card" key={selectedChild.id}>
										<div>
											<h3>{selectedChild.name}</h3>
											<span className={`staff-child-status ${selectedChild.status === "Present" ? "present" : ""}`}>{selectedChild.status}</span>
										</div>
										{selectedChild.group && <p><strong>Group:</strong> {formatChildGroup(selectedChild)}</p>}
										<label>Authorized caretaker
											<select value={verification.caretaker} onChange={(event) => setVerification((current) => ({ ...current, caretaker: event.target.value }))}>
												<option value="">Select caretaker</option>
												{selectedChild.authorizedCaretakers.map((caretaker) => <option key={caretaker}>{caretaker}</option>)}
											</select>
										</label>
										<div className="staff-form-grid" style={{ marginTop: "12px" }}>
											<div className="staff-form-field"><span>Date</span><input type="date" value={verification.date} onChange={(event) => setVerification((current) => ({ ...current, date: event.target.value }))} /></div>
											<div className="staff-form-field"><span>Time</span><input type="time" value={verification.time} onChange={(event) => setVerification((current) => ({ ...current, time: event.target.value }))} /></div>
										</div>
										<div className="staff-attendance-actions">
											<button className="approve-button" type="button" disabled={isSaving} onClick={() => handleAttendance("drop-off")}>Verify drop-off</button>
											<button className="deny-button" type="button" disabled={isSaving} onClick={() => handleAttendance("pick-up")}>Verify pick-up</button>
										</div>
									</article>
							</div>
							) : <p className="empty-queue">Select a child to show the attendance verification options.</p>}
						</div>
					)}

					{!isLoading && !error && activeView === "history" && (
						<div>
							<div className="staff-panel-heading" style={{ marginBottom: "18px" }}>
								<div><p className="eyebrow">Historical records</p><h2>View attendance records</h2></div>
							</div>
							<div className="staff-action-form" style={{ marginTop: "0" }}>
								<div className="staff-form-grid">
									<div className="staff-form-field"><span>Filter by date</span><input type="date" value={historyDate} onChange={(event) => { setHistoryDate(event.target.value); setHistoryPage(0); }} /></div>
									<div className="staff-form-field"><span>Filter by child</span><input type="text" value={historyChild} onChange={(event) => { setHistoryChild(event.target.value); setHistoryPage(0); }} placeholder="e.g. Emma or Doe" /></div>
								</div>
							</div>
							<div className="staff-child-list" style={{ marginTop: "18px" }}>
								{filteredRecords.length > 0 ? visibleRecords.map((record) => (
									<article className="staff-child-card" key={record.id}>
										<div><h3>{record.childName}</h3><span className={`staff-child-status ${record.action === "Dropped off" ? "present" : ""}`}>{record.action}</span></div>
										<div className="staff-request-details"><p><strong>Date:</strong> {record.date}</p><p><strong>Time:</strong> {record.time}</p><p><strong>Group:</strong> {childByName[record.childName] ? formatChildGroup(childByName[record.childName]) : "Unassigned"}</p><p><strong>Caretaker:</strong> {record.caretaker}</p></div>
									</article>
								)) : <p className="empty-queue">No attendance records match your selected date or child.</p>}
							</div>
							{historyPageCount > 1 && (
								<nav className="user-list-pagination" aria-label="Attendance record pages">
									<button className="user-list-page-button" type="button" onClick={() => setHistoryPage((page) => page - 1)} disabled={historyPage === 0} aria-label="Show previous attendance records">
										← Previous
									</button>
									<span aria-live="polite">Showing {firstVisibleRecord}–{lastVisibleRecord} of {filteredRecords.length}</span>
									<button className="user-list-page-button" type="button" onClick={() => setHistoryPage((page) => page + 1)} disabled={historyPage >= historyPageCount - 1} aria-label="Show more attendance records">
										Next →
									</button>
								</nav>
							)}
						</div>
					)}
				</section>
			</section>
		</main>
	);
}

export default StaffAttendancePage;
