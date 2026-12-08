// Children are grouped by age band (Lambs, Cubs, Sunflowers, Birds), and each band is split into
// ten color groups, e.g. "Red Cubs", "Blue Cubs". The server (AgeGroups.java) chooses each child's
// color group; keep the bands, sizes and colors here in step with it.

export const groupColors = ["Red", "Orange", "Yellow", "Green", "Blue", "Purple", "Pink", "Teal", "Silver", "Gold"];

const bands = {
	Lambs: { band: "Lambs", label: "0-1 years", maxSize: 2 },
	Cubs: { band: "Cubs", label: "1-3 years", maxSize: 3 },
	Sunflowers: { band: "Sunflowers", label: "3-5 years", maxSize: 4 },
	Birds: { band: "Birds", label: "6+ years", maxSize: 6 },
};

/** The age band of a group name, e.g. "Blue Cubs" -> Cubs details; null if it isn't one. */
export function getBandOfGroup(group) {
	return bands[(group ?? "").trim().split(" ").pop()] ?? null;
}

export function getAgeGroup(dateOfBirth) {
	const birthDate = new Date(`${dateOfBirth}T00:00:00`);
	const today = new Date();
	let age = today.getFullYear() - birthDate.getFullYear();
	const birthdayHasPassed = (
		today.getMonth() > birthDate.getMonth()
		|| (today.getMonth() === birthDate.getMonth() && today.getDate() >= birthDate.getDate())
	);

	if (!birthdayHasPassed) age -= 1;

	if (age <= 1) return bands.Lambs;
	if (age <= 3) return bands.Cubs;
	if (age <= 5) return bands.Sunflowers;
	return bands.Birds;
}

/** The age band a child belongs in, e.g. "Cubs" (the color group is chosen by the server). */
export function getGroupForChild(dateOfBirth) {
	return getAgeGroup(dateOfBirth).band;
}

/** e.g. "Blue Cubs (1-3 years, max size 3)". The ages and size come from the group itself. */
export function formatChildGroup(child) {
	if (!child.group) return "Unassigned";

	const ageGroup = getBandOfGroup(child.group) ?? (child.dateOfBirth ? getAgeGroup(child.dateOfBirth) : null);
	return ageGroup ? `${child.group} (${ageGroup.label}, max size ${ageGroup.maxSize})` : child.group;
}
