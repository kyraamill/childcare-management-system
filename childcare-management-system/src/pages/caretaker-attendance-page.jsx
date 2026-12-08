import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import CaretakerNavigationBar from "../components/CaretakerNavigationBar";
import LoadState from "../components/LoadState";
import { api } from "../api";
import { getSessionUser, fullName } from "../api/session";
import { attendanceEvents } from "../api/records";
import { useApiData } from "../api/useApiData";

//the caretaker's children, plus every attendance record for each of them
async function loadAttendance(user) {
	if (!user?.firstName) return { children: [], events: [] };
	const children = (await api.children.getByCaretaker(user.firstName, user.lastName)).filter((child) => !child.archivedStatus);
	const records = (await Promise.all(children.map((child) => api.attendance.getByChild(child.firstName, child.lastName)))).flat();
	return {
		children: children.map((child) => ({ id: fullName(child), name: fullName(child), group: child.group || "Unassigned" })),
		events: attendanceEvents(records),
	};
}

function CaretakerAttendancePage() {
	const [searchParams] = useSearchParams();
	const user = getSessionUser();
	const { data, isLoading, error } = useApiData(() => loadAttendance(user), [user?.username]);
	const primaryChildren = data?.children ?? [];
	const [selectedChildId, setSelectedChildId] = useState(searchParams.get("child"));
	const [selectedDate, setSelectedDate] = useState("");
	const [historyPage, setHistoryPage] = useState(0);
	const selectedChild = primaryChildren.find((child) => child.id === selectedChildId) || primaryChildren[0];
	const childRecords = selectedChild ? (data?.events ?? []).filter((record) => (
		record.childName === selectedChild.name && (!selectedDate || record.date === selectedDate)
	)) : [];
	const recordsPerPage = 5;
	const historyPageCount = Math.ceil(childRecords.length / recordsPerPage);
	const visibleRecords = childRecords.slice(
		historyPage * recordsPerPage,
		(historyPage + 1) * recordsPerPage,
	);
	const firstVisibleRecord = historyPage * recordsPerPage + 1;
	const lastVisibleRecord = Math.min((historyPage + 1) * recordsPerPage, childRecords.length);

	if (isLoading || error) {
		return (
			<main className="staff-page caretaker-page">
				<CaretakerNavigationBar />
				<section className="caretaker-request-panel"><LoadState isLoading={isLoading} error={error} what="attendance records" /></section>
			</main>
		);
	}

	if (!selectedChild) {
		return (
			<main className="staff-page caretaker-page">
				<CaretakerNavigationBar />
				<section className="caretaker-request-panel caretaker-access-denied" aria-labelledby="attendance-access-title">
					<p className="eyebrow">Attendance access</p>
					<h1 id="attendance-access-title">Primary caretaker access required</h1>
					<p>Only a child&apos;s primary caretaker can view attendance records.</p>
				</section>
			</main>
		);
	}

	return (
		<main className="staff-page caretaker-page">
			<CaretakerNavigationBar />
			<header className="staff-header">
				<p className="eyebrow">Primary caretaker attendance</p>
				<h1 className="admin-main-text">Attendance records</h1>
				<p>Review check-in and pick-up records for children assigned to your caretaker account.</p>
			</header>

			<section className="caretaker-payment-page-workspace" aria-label="Caretaker attendance records">
				<section className="caretaker-child-panel">
					<div className="staff-panel-heading">
						<div><p className="eyebrow">Your primary caretaker profiles</p><h2>Choose a child</h2></div>
					</div>
					<div className="caretaker-child-selector" role="list" aria-label="Primary caretaker children">
						{primaryChildren.map((child) => (
							<button className={`caretaker-child-option ${child.id === selectedChild.id ? "selected" : ""}`} key={child.id} type="button" onClick={() => { setSelectedChildId(child.id); setHistoryPage(0); }}>
								<strong>{child.name}</strong><span>{child.group}</span>
							</button>
						))}
					</div>
				</section>

				<section className="caretaker-child-panel caretaker-payment-history caretaker-attendance-history">
					<p className="eyebrow">Attendance history</p>
					<h2>{selectedChild.name}&apos;s attendance</h2>
					<div className="attendance-date-filter">
						<label className="staff-form-field" htmlFor="attendance-date-filter"><span>Filter by day</span><input id="attendance-date-filter" type="date" value={selectedDate} onChange={(event) => { setSelectedDate(event.target.value); setHistoryPage(0); }} /></label>
						{selectedDate && <button className="deny-button" type="button" onClick={() => { setSelectedDate(""); setHistoryPage(0); }}>Show all days</button>}
					</div>
					<div className="caretaker-payment-records">
						{childRecords.length > 0 ? visibleRecords.map((record) => (
							<article className="caretaker-payment-record" key={record.id}>
								<div><strong>{record.action}</strong><span className={record.action === "Dropped off" ? "payment-status-paid" : "payment-status-pending"}>{record.date}</span></div>
								<p>Time: {record.time}</p>
								<small>Done by {record.caretaker}</small>
							</article>
						)) : <p className="empty-queue">No attendance records are available for this child.</p>}
					</div>
					{historyPageCount > 1 && (
						<nav className="user-list-pagination" aria-label="Attendance record pages">
							<button className="user-list-page-button" type="button" onClick={() => setHistoryPage((page) => page - 1)} disabled={historyPage === 0} aria-label="Show previous attendance records">
								← Previous
							</button>
							<span aria-live="polite">Showing {firstVisibleRecord}–{lastVisibleRecord} of {childRecords.length}</span>
							<button className="user-list-page-button" type="button" onClick={() => setHistoryPage((page) => page + 1)} disabled={historyPage >= historyPageCount - 1} aria-label="Show more attendance records">
								Next →
							</button>
						</nav>
					)}
				</section>
			</section>
		</main>
	);
}

export default CaretakerAttendancePage;
