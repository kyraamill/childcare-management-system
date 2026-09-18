import { getGroupForChild } from "./child-groups";

export const initialChildren = [
	{
		id: 1,
		name: "Avery Johnson",
		dateOfBirth: "2019-03-14",
		group: "Bluebirds",
		authorizedCaretakers: ["Maria Johnson", "David Johnson"],
		status: "Not checked in",
	},
	{
		id: 2,
		name: "Jordan Williams",
		dateOfBirth: "2018-08-02",
		group: "Bluebirds",
		authorizedCaretakers: ["Tanya Williams"],
		status: "Present",
	},
];

const rosterStorageKey = "smart-children-staff-roster";

export function loadStaffRoster() {
	const savedRoster = window.localStorage.getItem(rosterStorageKey);
	const roster = savedRoster ? JSON.parse(savedRoster) : initialChildren;
	return roster.map((child) => (
		child.dateOfBirth ? { ...child, group: getGroupForChild(child.dateOfBirth) } : child
	));
}

export function saveStaffRoster(roster) {
	window.localStorage.setItem(rosterStorageKey, JSON.stringify(roster));
}