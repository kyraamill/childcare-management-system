// Functions the React pages call to read and change data in the backend.
// Each one maps to a route in src/main/java/childmanagement/ApiServer.java.
//
// Usage in a component:
//   import { api } from "../api";
//   const children = await api.children.getAll();
//
// Every function returns a Promise and throws an ApiError (with .message and .status) on failure.
// Dates are ISO strings: "2024-03-15" for dates, "2024-03-15T08:30" for date-times.

import { request } from "./client";

export { ApiError } from "./client";

const post = (path, body) => request(path, { method: "POST", body });

export const api = {
	auth: {
		/** @returns {Promise<{username, email, role, displayName}>} */
		login: (username, password) => post("/api/login", { username, password }),
		logout: () => post("/api/logout"),
		/** The logged-in user, or null. */
		currentUser: () => request("/api/me"),
	},

	accounts: {
		/**
		 * Creates login credentials with a generated username and password.
		 * @param {{firstName, lastName, email, role}} account  role: "Admin" | "Staff" | "Caretaker"
		 * @returns {Promise<{username, password}>} the plain password is only ever returned here
		 */
		create: (account) => post("/api/accounts", account),
		remove: (username) => post("/api/accounts/remove", { username }),
	},

	children: {
		getAll: () => request("/api/children"),
		getByCaretaker: (caretakerFirstName, caretakerLastName) =>
			request("/api/children", { query: { caretakerFirstName, caretakerLastName } }),
		getOne: (firstName, lastName) => request("/api/children/one", { query: { firstName, lastName } }),
	},

	staff: {
		getAll: () => request("/api/staff"),
		archive: (username) => post("/api/staff/archive", { username }),
	},

	primaryCaretakers: {
		getAll: () => request("/api/primary-caretakers"),
		archive: (firstName, lastName) => post("/api/primary-caretakers/archive", { firstName, lastName }),
	},

	secondaryCaretakers: {
		getAll: () => request("/api/secondary-caretakers"),
		archive: (firstName, lastName) => post("/api/secondary-caretakers/archive", { firstName, lastName }),
		/** Secondary caretakers assigned to a child. */
		getForChild: (childFirstName, childLastName) =>
			request("/api/assignments", { query: { childFirstName, childLastName } }),
		assign: (assignment) => post("/api/assignments", assignment),
		unassign: (assignment) => post("/api/assignments/remove", assignment),
	},

	medications: {
		getForChild: (childFirstName, childLastName) =>
			request("/api/medications", { query: { childFirstName, childLastName } }),
		/** @param {{childFirstName, childLastName, name, directions, dosage, notes?}} medication */
		add: (medication) => post("/api/medications", medication),
		/** Changes directions/dosage/notes of the medication with the same child and name. */
		update: (medication) => request("/api/medications", { method: "PUT", body: medication }),
		remove: (childFirstName, childLastName, name) =>
			post("/api/medications/remove", { childFirstName, childLastName, name }),
	},

	// Request types: "Add" or "Removal" ("add"/"remove" also work).
	childRequests: {
		/** Requests waiting for review, oldest first. */
		getQueue: (type) => request("/api/child-requests", { query: { type } }),
		/**
		 * For "Removal", only firstName, lastName, requestType and removalReason are needed.
		 * @param {{firstName, lastName, primaryCaretakerFirstName, primaryCaretakerLastName,
		 *          dateOfBirth, medicationInfo?, group?, requestType, removalReason?}} childRequest
		 */
		submit: (childRequest) => post("/api/child-requests", childRequest),
		/** Takes the oldest request off the queue for review. Call approve or reject next. */
		takeNext: (type) => post("/api/child-requests/next", { type }),
		approve: (firstName, lastName) => post("/api/child-requests/approve", { firstName, lastName }),
		reject: (firstName, lastName) => post("/api/child-requests/reject", { firstName, lastName }),
	},

	userRequests: {
		/** Requests waiting for review, oldest first. */
		getQueue: (type) => request("/api/user-requests", { query: { type } }),
		/**
		 * accountType: "Staff", "Caretaker" or "Secondary Caretaker"
		 * @param {{firstName, lastName, email, phone, addressLine1?, addressLine2?, city?, state?,
		 *          zipCode?, accountType, requestType, removalReason?}} userRequest
		 */
		submit: (userRequest) => post("/api/user-requests", userRequest),
		takeNext: (type) => post("/api/user-requests/next", { type }),
		approve: (firstName, lastName) => post("/api/user-requests/approve", { firstName, lastName }),
		reject: (firstName, lastName) => post("/api/user-requests/reject", { firstName, lastName }),
	},

	attendance: {
		getAll: () => request("/api/attendance"),
		getByDate: (date) => request("/api/attendance", { query: { date } }),
		getByChild: (childFirstName, childLastName) =>
			request("/api/attendance", { query: { childFirstName, childLastName } }),
		/**
		 * @param {{childFirstName, childLastName, dropOffFirstName, dropOffLastName, staffUsername?, dropOffTime?}} dropOff
		 * @returns the saved record, including its attendanceID
		 */
		dropOff: (dropOff) => post("/api/attendance/drop-off", dropOff),
		/** @param {{attendanceID, pickUpFirstName, pickUpLastName, pickUpTime?}} pickUp */
		pickUp: (pickUp) => post("/api/attendance/pick-up", pickUp),
	},

	payments: {
		getAll: () => request("/api/payments"),
		getByChild: (childFirstName, childLastName) =>
			request("/api/payments", { query: { childFirstName, childLastName } }),
		getOutstanding: () => request("/api/payments/outstanding"),
		/** @returns the saved payment, including its paymentID */
		create: (childFirstName, childLastName, amountDue) =>
			post("/api/payments", { childFirstName, childLastName, amountDue }),
		/** Saves a whole payment object (as returned by getAll/getByChild) after you change it. */
		update: (payment) => request("/api/payments", { method: "PUT", body: payment }),
	},
};
