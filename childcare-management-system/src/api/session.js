// Who is logged in, as far as the PAGES are concerned.
//
// The real login lives on the server: logging in creates a session there, and the browser holds
// its ID in an HttpOnly "SESSION" cookie that JavaScript can't read (see docs/SESSIONS.md). The
// server checks that cookie on every request, so this file is never trusted for security.
//
// This sessionStorage copy only exists so pages can show the user's name and role without asking
// the server first. sessionStorage is per browser tab and is cleared when the tab closes.

import { api } from "./index";

const storageKey = "currentUser";

/** Saves the user returned by api.auth.verifyCode:{username, email, role, firstName, lastName, displayName}. */
export function saveSession(user) {
	sessionStorage.setItem(storageKey, JSON.stringify(user));
	// older keys still read by the navigation bars
	if (isRole(user, "staff")) sessionStorage.setItem("staffDisplayName", user.displayName);
	if (isRole(user, "caretaker")) sessionStorage.setItem("caretakerDisplayName", user.displayName);
}

/** The logged-in user, or null. */
export function getSessionUser() {
	try {
		return JSON.parse(sessionStorage.getItem(storageKey)) ?? null;
	} catch {
		return null;
	}
}

/** Ends the session here and on the backend. Safe to call even if the backend is down. */
export async function logout() {
	sessionStorage.removeItem(storageKey);
	sessionStorage.removeItem("staffDisplayName");
	sessionStorage.removeItem("caretakerDisplayName");
	try {
		await api.auth.logout();
	} catch {
		// the local session is already cleared
	}
}

export function isRole(user, role) {
	return (user?.role ?? "").toLowerCase().includes(role);
}

/** "First Last" for a person record (child, caretaker, staff, request). */
export function fullName(person) {
	return `${person.firstName} ${person.lastName}`;
}
