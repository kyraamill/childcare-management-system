import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import CaretakerNavigationBar from "../components/CaretakerNavigationBar";

const children = [
	{ id: 1, name: "Avery Johnson", group: "Bluebirds", primaryCaretaker: "Jane Doe" },
	{ id: 2, name: "Jordan Williams", group: "Bluebirds", primaryCaretaker: "Tanya Williams" },
	{ id: 3, name: "Sofia Martinez", group: "Sunflowers", primaryCaretaker: "Jane Doe" },
];

const attendanceRecords = [
	{ id: 1, childId: 1, date: "2026-09-15", time: "08:15", action: "Dropped off", caretaker: "Maria Johnson" },
	{ id: 2, childId: 1, date: "2026-09-14", time: "16:55", action: "Picked up", caretaker: "David Johnson" },
	{ id: 3, childId: 3, date: "2026-09-14", time: "08:30", action: "Dropped off", caretaker: "Luis Martinez" },
];

function CaretakerAttendancePage() {
	const [searchParams] = useSearchParams();
	const caretakerName = sessionStorage.getItem("caretakerDisplayName") || "Jane Doe";
	const primaryChildren = children.filter((child) => child.primaryCaretaker.toLowerCase() === caretakerName.trim().toLowerCase());
	const requestedChild = children.find((child) => child.name === searchParams.get("child"));
	const [selectedChildId, setSelectedChildId] = useState(requestedChild?.id || primaryChildren[0]?.id);
	const [selectedDate, setSelectedDate] = useState("");
	const selectedChild = primaryChildren.find((child) => child.id === selectedChildId) || primaryChildren[0];
	const childRecords = selectedChild ? attendanceRecords.filter((record) => (
		record.childId === selectedChild.id && (!selectedDate || record.date === selectedDate)
	)) : [];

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
							<button className={`caretaker-child-option ${child.id === selectedChild.id ? "selected" : ""}`} key={child.id} type="button" onClick={() => setSelectedChildId(child.id)}>
								<strong>{child.name}</strong><span>{child.group}</span>
							</button>
						))}
					</div>
				</section>

				<section className="caretaker-child-panel caretaker-payment-history">
					<p className="eyebrow">Attendance history</p>
					<h2>{selectedChild.name}&apos;s attendance</h2>
					<div className="attendance-date-filter">
						<label className="staff-form-field" htmlFor="attendance-date-filter"><span>Filter by day</span><input id="attendance-date-filter" type="date" value={selectedDate} onChange={(event) => setSelectedDate(event.target.value)} /></label>
						{selectedDate && <button className="deny-button" type="button" onClick={() => setSelectedDate("")}>Show all days</button>}
					</div>
					<div className="caretaker-payment-records">
						{childRecords.length > 0 ? childRecords.map((record) => (
							<article className="caretaker-payment-record" key={record.id}>
								<div><strong>{record.action}</strong><span className={record.action === "Dropped off" ? "payment-status-paid" : "payment-status-pending"}>{record.date}</span></div>
								<p>Time: {record.time}</p>
								<small>Done by {record.caretaker}</small>
							</article>
						)) : <p className="empty-queue">No attendance records are available for this child.</p>}
					</div>
				</section>
			</section>
		</main>
	);
}

export default CaretakerAttendancePage;
