export const initialChildren = [
	{
		id: 1,
		name: "Avery Johnson",
		authorizedCaretakers: ["Maria Johnson", "David Johnson"],
		status: "Not checked in",
	},
	{
		id: 2,
		name: "Jordan Williams",
		authorizedCaretakers: ["Tanya Williams"],
		status: "Present",
	},
];

const rosterStorageKey = "smart-children-staff-roster";

export function loadStaffRoster() {
	const savedRoster = window.localStorage.getItem(rosterStorageKey);
	return savedRoster ? JSON.parse(savedRoster) : initialChildren;
}

export function saveStaffRoster(roster) {
	window.localStorage.setItem(rosterStorageKey, JSON.stringify(roster));
}