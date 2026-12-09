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
		/**
		 * Step 1: checks the password and emails a verification code. Doesn't log in yet.
		 * @returns {Promise<{challengeId, maskedEmail}>}
		 */
		login: (username, password) => post("/api/login", { username, password }),
		/**
		 * Step 2: the code from the email. Starts the session.
		 * @returns {Promise<{username, email, role, displayName, mustChangePassword}>}
		 *   mustChangePassword: still on a temporary password; every other route is refused until it is changed
		 */
		verifyCode: (challengeId, code) => post("/api/login/verify", { challengeId, code }),
		/** Emails a new code for the same login attempt. */
		resendCode: (challengeId) => post("/api/login/resend", { challengeId }),
		/** Throws away a login attempt that is waiting for its code. */
		cancelLogin: (challengeId) => post("/api/login/cancel", { challengeId }),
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
		/** Changes the logged-in user's password. */
		changePassword: (oldPassword, newPassword) => post("/api/accounts/change-password", { oldPassword, newPassword }),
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
		/** @param {{username, email, phone}} contact */
		update: (contact) => post("/api/staff/update", contact),
	},

	primaryCaretakers: {
		getAll: () => request("/api/primary-caretakers"),
		archive: (firstName, lastName) => post("/api/primary-caretakers/archive", { firstName, lastName }),
		/** @param {{firstName, lastName, email, phone, addressLine1, addressLine2?, city, state, zipcode}} contact */
		update: (contact) => post("/api/primary-caretakers/update", contact),
		/** {firstName, lastName} of primary caretakers with an account (not you) who can be added as a secondary caretaker. */
		getLinkable: () => request("/api/primary-caretakers/linkable"),
	},

	secondaryCaretakers: {
		getAll: () => request("/api/secondary-caretakers"),
		archive: (firstName, lastName) => post("/api/secondary-caretakers/archive", { firstName, lastName }),
		/** Secondary caretakers assigned to a child. */
		getForChild: (childFirstName, childLastName) =>
			request("/api/assignments", { query: { childFirstName, childLastName } }),
		assign: (assignment) => post("/api/assignments", assignment),
		/**
		 * Creates the secondary caretaker if needed, then authorizes them for the child.
		 * @param {{childFirstName, childLastName, firstName, lastName, email, phone, addressLine1, addressLine2?, city, state, zipcode}} caretaker
		 */
		addToChild: (caretaker) => post("/api/assignments/add-caretaker", caretaker),
		/**
		 * Authorizes an existing primary caretaker for the child; their details come from their account.
		 * @param {{childFirstName, childLastName, caretakerFirstName, caretakerLastName}} assignment
		 */
		addPrimaryToChild: (assignment) => post("/api/assignments/add-primary-caretaker", assignment),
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
		/** @returns {Promise<{username?, password?, emailSent?: boolean, emailError?: string}>} */
		approve: (firstName, lastName) => post("/api/user-requests/approve", { firstName, lastName }),
		/** @returns {Promise<{ok?: boolean, emailSent?: boolean, emailError?: string}>} */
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
		/**
		 * @param {{childFirstName, childLastName, amountDue, amountPaid?, status?, recordedAt?, dueDate?}} payment
		 * @returns the saved payment, including its paymentID
		 */
		create: (payment) => post("/api/payments", payment),
		/** A caretaker's payment toward one bill (payment record). Returns the updated record. */
		pay: (paymentID, amount) => post("/api/payments/pay", { paymentID, amount }),
		/** Deletes a payment record (staff only). */
		remove: (paymentID) => post("/api/payments/remove", { paymentID }),
		/** Saves a whole payment object (as returned by getAll/getByChild) after you change it. */
		update: (payment) => request("/api/payments", { method: "PUT", body: payment }),
	},
};
