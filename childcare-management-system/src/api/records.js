// Helpers that turn backend records into the shapes the pages display.

import { api } from "./index";
import { fullName } from "./session";

/** Joins address fields from the database into one line. */
export function formatAddress(person) {
	const street = [person.addressLine1, person.addressLine2].filter(Boolean).join(", ");
	return [street, person.city, [person.state, person.zipcode ?? person.zipCode].filter(Boolean).join(" ")].filter(Boolean).join(", ");
}

/** userrequests.AccountType is "Staff" or "Caretaker"; this is how it is shown (and the avatar's CSS class). */
export function accountTypeLabel(accountType) {
	return (accountType ?? "").toLowerCase().includes("staff") ? "Staff member" : (accountType || "Caretaker");
}

/** Splits "2026-10-19T08:05" (or "...T08:05:30") into {date: "2026-10-19", time: "08:05"}. */
export function splitDateTime(value) {
	if (!value) return { date: "", time: "" };
	const [date, time = ""] = value.split("T");
	return { date, time: time.slice(0, 5) };
}

export function todayISO() {
	const now = new Date();
	return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

/** The current local date and time as "2026-11-29T14:05" (the format the backend expects). */
export function nowLocalISO() {
	const now = new Date();
	return `${todayISO()}T${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
}

/** Gives each medication an id (its name is unique per child) so lists can use it as a React key. */
export function withMedicationIds(medications = []) {
	return medications.map((medication) => ({ ...medication, id: medication.id ?? medication.name }));
}

/**
 * Child requests store their medications in one text column (MedicationInfo) as a JSON array.
 * Older rows may hold plain text, which is shown as one medication.
 */
export function parseMedicationInfo(info) {
	if (!info || !info.trim()) return [];
	try {
		const parsed = JSON.parse(info);
		if (Array.isArray(parsed)) return withMedicationIds(parsed.filter((medication) => medication?.name));
	} catch {
		// plain text
	}
	return [{ id: "info", name: info.trim(), dosage: "", directions: "", notes: "" }];
}

/** Turns a medication list into the MedicationInfo text a child request stores. */
export function serializeMedications(medications) {
	const cleaned = medications
		.map(({ name, dosage, directions, notes }) => ({ name: name.trim(), dosage: dosage.trim(), directions: directions.trim(), notes: notes.trim() }))
		.filter((medication) => medication.name);
	return cleaned.length ? JSON.stringify(cleaned) : null;
}

/**
 * Adds each child's secondary caretakers: `otherCaretakers` (names) plus a `caretakerDetails`
 * map of name -> contact details shared by all the children.
 */
export async function withSecondaryCaretakers(children) {
	const lists = await Promise.all(children.map((child) => api.secondaryCaretakers.getForChild(child.firstName, child.lastName)));
	const caretakerDetails = {};
	const withCaretakers = children.map((child, index) => ({
		...child,
		id: fullName(child), // first + last name is the child's key in the database
		medications: withMedicationIds(child.medications),
		otherCaretakers: lists[index].map((caretaker) => {
			const name = fullName(caretaker);
			caretakerDetails[name] = { ...caretaker, mailingAddress: formatAddress(caretaker) };
			return name;
		}),
	}));
	return { children: withCaretakers, caretakerDetails };
}

/** The logged-in primary caretaker's active children, with their secondary caretakers. */
export async function loadCaretakerChildren(user) {
	if (!user?.firstName) return { children: [], caretakerDetails: {} };
	const children = await api.children.getByCaretaker(user.firstName, user.lastName);
	return withSecondaryCaretakers(children.filter((child) => !child.archivedStatus));
}

/**
 * Every child (for staff pages), with secondary caretakers, `authorizedCaretakers`
 * (primary + secondary names), today's attendance `status` and `openAttendance`
 * (today's record that hasn't been picked up yet, if any).
 */
export async function loadAllChildren({ includeArchived = false } = {}) {
	const [allChildren, todaysRecords] = await Promise.all([
		api.children.getAll(),
		api.attendance.getByDate(todayISO()),
	]);
	const children = includeArchived ? allChildren : allChildren.filter((child) => !child.archivedStatus);
	const { children: withCaretakers, caretakerDetails } = await withSecondaryCaretakers(children);
	const latest = latestAttendanceToday(todaysRecords);
	return {
		caretakerDetails,
		children: withCaretakers.map((child) => {
			const record = latest[child.id];
			return {
				...child,
				name: child.id,
				authorizedCaretakers: [`${child.primaryCaretakerFirstName} ${child.primaryCaretakerLastName}`, ...child.otherCaretakers],
				status: child.archivedStatus ? "Archived" : attendanceStatus(record),
				openAttendance: record && !record.pickUpTime ? record : null,
			};
		}),
	};
}

/** The most recent attendance record per child for today, keyed by child name. */
export function latestAttendanceToday(records) {
	const today = todayISO();
	const latest = {};
	for (const record of records) {
		if (splitDateTime(record.dropOffTime).date !== today) continue;
		const name = `${record.childFirstName} ${record.childLastName}`;
		if (!latest[name] || record.dropOffTime > latest[name].dropOffTime) latest[name] = record;
	}
	return latest;
}

/** "Present", "Checked out" or "Not checked in", from today's latest record for the child. */
export function attendanceStatus(latestRecord) {
	if (!latestRecord) return "Not checked in";
	return latestRecord.pickUpTime ? "Checked out" : "Present";
}

/**
 * Each attendance record holds a drop-off and (once picked up) a pick-up. The pages list these
 * as separate events: {id, childName, date, time, action, caretaker}.
 */
export function attendanceEvents(records) {
	const events = [];
	for (const record of records) {
		const childName = `${record.childFirstName} ${record.childLastName}`;
		const dropOff = splitDateTime(record.dropOffTime);
		events.push({
			id: `${record.attendanceID}-drop-off`, childName, ...dropOff, action: "Dropped off",
			caretaker: [record.dropOffFirstName, record.dropOffLastName].filter(Boolean).join(" ") || "Not recorded",
		});
		if (record.pickUpTime) {
			events.push({
				id: `${record.attendanceID}-pick-up`, childName, ...splitDateTime(record.pickUpTime), action: "Picked up",
				caretaker: [record.pickUpFirstName, record.pickUpLastName].filter(Boolean).join(" ") || "Not recorded",
			});
		}
	}
	// newest first
	return events.sort((a, b) => `${b.date}T${b.time}`.localeCompare(`${a.date}T${a.time}`));
}

/** Money helpers for payment records ({amountDue, amountPaid}). */
export function balanceOf(payment) {
	return Math.max(Math.round((payment.amountDue - payment.amountPaid) * 100) / 100, 0);
}

/** A bill is overdue when money is still owed and its due date (DueDate) is before today. */
export function isOverdue(payment) {
	return balanceOf(payment) > 0 && Boolean(payment.dueDate) && splitDateTime(payment.dueDate).date < todayISO();
}

/** Formats a backend date-time ("2026-12-14T23:59") as "December 14, 2026". */
export function formatDueDate(value) {
	const { date } = splitDateTime(value);
	if (!date) return "No due date";
	const [year, month, day] = date.split("-").map(Number);
	return new Intl.DateTimeFormat("en-US", { month: "long", day: "numeric", year: "numeric" }).format(new Date(year, month - 1, day));
}

/** The earliest due date among bills that still have money owed, or null. */
export function nextDueDate(payments) {
	return payments
		.filter((payment) => balanceOf(payment) > 0 && payment.dueDate)
		.map((payment) => payment.dueDate)
		.sort()[0] ?? null;
}

export function paymentTotals(payments) {
	return payments.reduce((totals, payment) => ({
		paid: totals.paid + payment.amountPaid,
		due: totals.due + balanceOf(payment),
	}), { paid: 0, due: 0 });
}
