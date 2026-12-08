export function getAgeGroup(dateOfBirth) {
	const birthDate = new Date(`${dateOfBirth}T00:00:00`);
	const today = new Date();
	let age = today.getFullYear() - birthDate.getFullYear();
	const birthdayHasPassed = (
		today.getMonth() > birthDate.getMonth()
		|| (today.getMonth() === birthDate.getMonth() && today.getDate() >= birthDate.getDate())
	);

	if (!birthdayHasPassed) age -= 1;

	if (age <= 1) return { label: "0-1 years", maxSize: 2 };
	if (age <= 3) return { label: "1-3 years", maxSize: 3 };
	if (age <= 5) return { label: "3-5 years", maxSize: 4 };
	return { label: "6+ years", maxSize: 6 };
}

// The server works out the real group (AgeGroups.java); this is for previews. Keep the two in step.
export function getGroupForChild(dateOfBirth) {
	const ageGroup = getAgeGroup(dateOfBirth);

	if (ageGroup.label === "0-1 years") return "Lambs";
	if (ageGroup.label === "1-3 years") return "Cubs";
	if (ageGroup.label === "3-5 years") return "Sunflowers";
	return "Bluebirds";
}

export function formatChildGroup(child) {
	if (!child.group || !child.dateOfBirth) return child.group || "Unassigned";

	const ageGroup = getAgeGroup(child.dateOfBirth);
	return `${child.group} (${ageGroup.label}, max size ${ageGroup.maxSize})`;
}
