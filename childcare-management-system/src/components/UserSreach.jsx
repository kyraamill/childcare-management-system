import { useState } from "react";
import { useNavigate } from "react-router-dom";
import NavigationBar from "./NavigationBar";
import LoadState from "./LoadState";
import { usStateAbbreviations } from "../data/us-states";
import { api } from "../api";
import { formatAddress } from "../api/records";
import { useApiData } from "../api/useApiData";

function formatPhoneNumber(phone) {
	const digits = (phone ?? "").replace(/\D/g, "");

	if (digits.length !== 10) {
		return phone;
	}

	return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

//every account with a login: staff members and primary caretakers
async function loadAccounts() {
	const [staff, caretakers] = await Promise.all([api.staff.getAll(), api.primaryCaretakers.getAll()]);
	const toAccount = (person, accountType) => ({
		...person,
		id: person.username,
		accountType,
		mailingAddress: formatAddress(person),
		status: person.archivedStatus ? "Archived" : "Active",
	});
	return [
		...staff.map((person) => toAccount(person, "Staff member")),
		...caretakers.map((person) => toAccount(person, "Caretaker")),
	].sort((a, b) => `${a.lastName} ${a.firstName}`.localeCompare(`${b.lastName} ${b.firstName}`));
}

function UserSearch() {
	const navigate = useNavigate();
	const { data, isLoading, error, reload } = useApiData(loadAccounts, []);
	const userAccounts = data ?? [];
	const [searchTerm, setSearchTerm] = useState("");
	const [selectedUserId, setSelectedUserId] = useState(null);
	const [isEditing, setIsEditing] = useState(false);
	const [editedUser, setEditedUser] = useState(null);
	const [editErrors, setEditErrors] = useState({});
	const [showSaveConfirmation, setShowSaveConfirmation] = useState(false);
	const [saveMessage, setSaveMessage] = useState("");
	const selectedUser = userAccounts.find((user) => user.id === selectedUserId) ?? null;

	const matchingUsers = userAccounts.filter((user) => {
		const searchableText = `${user.firstName} ${user.lastName} ${user.username} ${user.email}`.toLowerCase();
		return searchableText.includes(searchTerm.trim().toLowerCase());
	});

	function handleSearch(event) {
		event.preventDefault();
		selectUser(matchingUsers[0] || null);
	}

	function handleSearchChange(event) {
		const nextSearchTerm = event.target.value;
		setSearchTerm(nextSearchTerm);

		if (!nextSearchTerm.trim()) {
			selectUser(null);
		}
	}

	function selectUser(user) {
		setSelectedUserId(user?.id ?? null);
		setEditedUser(user ? { ...user } : null);
		setIsEditing(false);
		setEditErrors({});
		setSaveMessage("");
	}

	function handleEditChange(event) {
		const { name, value } = event.target;
		setEditedUser((currentUser) => ({ ...currentUser, [name]: value }));
		setEditErrors((currentErrors) => ({ ...currentErrors, [name]: "" }));
	}

	function startEditing() {
		setEditedUser({ ...selectedUser, phone: formatPhoneNumber(selectedUser.phone), addressLine2: selectedUser.addressLine2 ?? "" });
		setEditErrors({});
		setSaveMessage("");
		setIsEditing(true);
	}

	function handleEditSubmit(event) {
		event.preventDefault();
		const nextErrors = {};
		const emailPattern = /^[^\s@]+@[^\s@]+\.com$/i;
		const phoneCharactersPattern = /^[\d\s().-]+$/;
		const isCaretaker = editedUser.accountType.toLowerCase() === "caretaker";

		if (!editedUser.email.trim()) {
			nextErrors.email = "Email address is required.";
		} else if (!emailPattern.test(editedUser.email.trim())) {
			nextErrors.email = "Enter an email address ending in .com, such as name@example.com.";
		}
		if (isCaretaker && !editedUser.addressLine1?.trim()) nextErrors.addressLine1 = "Street address is required.";
		if (isCaretaker && !editedUser.city?.trim()) nextErrors.city = "City is required.";
		if (isCaretaker && !editedUser.state) nextErrors.state = "Select a state abbreviation.";
		if (isCaretaker && !/^\d{5}(-\d{4})?$/.test(editedUser.zipcode?.trim() ?? "")) nextErrors.zipcode = "Enter a 5-digit ZIP code.";
		if (!editedUser.phone.trim()) {
			nextErrors.phone = "Phone number is required.";
		} else if (!phoneCharactersPattern.test(editedUser.phone.trim()) || editedUser.phone.replace(/\D/g, "").length !== 10) {
			nextErrors.phone = "Enter a phone number with all 10 digits. Spaces, hyphens, and parentheses are allowed.";
		}

		if (Object.keys(nextErrors).length > 0) {
			setEditErrors(nextErrors);
			return;
		}

		setShowSaveConfirmation(true);
	}

	//saves to staffrecords or primarycaretakerrecord (and the login's email)
	async function confirmSaveChanges() {
		const contact = { email: editedUser.email.trim(), phone: editedUser.phone.replace(/\D/g, "") };
		try {
			if (editedUser.accountType.toLowerCase() === "caretaker") {
				await api.primaryCaretakers.update({
					...contact,
					firstName: editedUser.firstName,
					lastName: editedUser.lastName,
					addressLine1: editedUser.addressLine1.trim(),
					addressLine2: editedUser.addressLine2.trim() || null,
					city: editedUser.city.trim(),
					state: editedUser.state,
					zipcode: editedUser.zipcode.trim(),
				});
			} else {
				await api.staff.update({ ...contact, username: editedUser.username });
			}
		} catch (saveError) {
			setShowSaveConfirmation(false);
			setSaveMessage(`Could not save changes: ${saveError.message}`);
			return;
		}
		setIsEditing(false);
		setEditErrors({});
		setShowSaveConfirmation(false);
		setSaveMessage("Changes saved.");
		reload();
	}

	function handleEditCancel() {
		setEditedUser(selectedUser ? { ...selectedUser } : null);
		setIsEditing(false);
		setEditErrors({});
	}

	function fieldError(name) {
		return editErrors[name] && <span id={`${name}-error`} className="edit-field-error">{editErrors[name]}</span>;
	}

	return (
		<main className="users-page">
			<NavigationBar />
			<header className="users-header">
				<button className="back-button" type="button" onClick={() => navigate("/administrator")}>
					Back to dashboard
				</button>
				<p className="eyebrow">Account directory</p>
				<h1 className="admin-main-text">Find a User Account</h1>
				<p>Search by name, username, or email address to view an account.</p>
			</header>

			<section className="users-workspace" aria-label="User account search">
				<div className="user-search-panel">
					<form className="user-search-form" onSubmit={handleSearch}>
						<label htmlFor="user-search">Search accounts</label>
						<div className="user-search-controls">
							<input
								id="user-search"
								type="search"
								value={searchTerm}
								onChange={handleSearchChange}
								placeholder="e.g. jane or gmail.com"
							/>
							<button className="login-button user-search-button" type="submit">Search</button>
						</div>
					</form>

					<p className="user-result-count" aria-live="polite">
						{matchingUsers.length} {matchingUsers.length === 1 ? "account" : "accounts"} found
					</p>

					<div className="user-list" role="listbox" aria-label="Matching user accounts">
						<LoadState isLoading={isLoading} error={error} what="accounts" />
						{!isLoading && !error && (matchingUsers.length > 0 ? matchingUsers.map((user) => (
							<button
								className={`user-list-item ${selectedUser?.id === user.id ? "selected" : ""}`}
								key={user.id}
								type="button"
								onClick={() => selectUser(user)}
								role="option"
								aria-selected={selectedUser?.id === user.id}
							>
								<span className={`request-avatar request-avatar--${user.accountType.toLowerCase().replace(/\s+/g, "-")}`}>{user.firstName[0]}{user.lastName[0]}</span>
								<span className="request-list-copy">
									<strong>{user.firstName} {user.lastName}</strong>
									<span>@{user.username}</span>
								</span>
							</button>
						)) : <p className="empty-queue">No accounts match your search.</p>)}
					</div>
				</div>

				<div className="user-details-panel">
					{saveMessage && <p className="request-status" role="status">{saveMessage}</p>}
					{selectedUser ? (
						isEditing ? (
							<form className="user-edit-form" onSubmit={handleEditSubmit} noValidate>
								<p className="eyebrow">Edit user account</p>
								<div className="user-edit-fields">
									<label>First name<span className="user-readonly-value">{editedUser.firstName}</span></label>
									<label>Last name<span className="user-readonly-value">{editedUser.lastName}</span></label>
									<label>Username<span className="user-readonly-value">{editedUser.username}</span></label>
									<label>Email address *<input name="email" type="email" value={editedUser.email} onChange={handleEditChange} required aria-invalid={Boolean(editErrors.email)} aria-describedby={editErrors.email ? "email-error" : undefined} />{fieldError("email")}</label>
									{editedUser.accountType.toLowerCase() === "caretaker" && <>
										<label>Street address *<input name="addressLine1" value={editedUser.addressLine1 ?? ""} onChange={handleEditChange} maxLength={50} required aria-invalid={Boolean(editErrors.addressLine1)} aria-describedby={editErrors.addressLine1 ? "addressLine1-error" : undefined} />{fieldError("addressLine1")}</label>
										<label>Address line 2<input name="addressLine2" value={editedUser.addressLine2 ?? ""} onChange={handleEditChange} maxLength={50} /></label>
										<label>City *<input name="city" value={editedUser.city ?? ""} onChange={handleEditChange} maxLength={50} required aria-invalid={Boolean(editErrors.city)} aria-describedby={editErrors.city ? "city-error" : undefined} />{fieldError("city")}</label>
										<label>State *<select name="state" value={editedUser.state || ""} onChange={handleEditChange} required aria-invalid={Boolean(editErrors.state)} aria-describedby={editErrors.state ? "state-error" : undefined}><option value="">Select state</option>{usStateAbbreviations.map((state) => <option key={state} value={state}>{state}</option>)}</select>{fieldError("state")}</label>
										<label>ZIP code *<input name="zipcode" value={editedUser.zipcode ?? ""} onChange={handleEditChange} inputMode="numeric" required aria-invalid={Boolean(editErrors.zipcode)} aria-describedby={editErrors.zipcode ? "zipcode-error" : undefined} />{fieldError("zipcode")}</label>
									</>}
									<label>Phone number *<input name="phone" type="tel" value={editedUser.phone} onChange={handleEditChange} required placeholder="(###)###-####" aria-invalid={Boolean(editErrors.phone)} aria-describedby={editErrors.phone ? "phone-error" : undefined} />{fieldError("phone")}</label>
									<label>Account Type<span className="user-readonly-value">{editedUser.accountType}</span></label>
								</div>
								<div className="user-edit-actions">
									<button className="login-button" type="submit">Save changes</button>
									<button className="cancel-button" type="button" onClick={handleEditCancel}>Cancel</button>
								</div>
							</form>
						) : (
							<>
								<p className="eyebrow">User account</p>
								<div className="user-details-heading">
									<h2>{selectedUser.firstName} {selectedUser.lastName}</h2>
									<button className="edit-user-button" type="button" onClick={startEditing}>Edit information</button>
								</div>
								<dl className="request-details">
									<div><dt>Username</dt><dd>@{selectedUser.username}</dd></div>
									<div><dt>Email address</dt><dd>{selectedUser.email}</dd></div>
									{selectedUser.accountType.toLowerCase() === "caretaker" && <div><dt>Mailing address</dt><dd>{selectedUser.mailingAddress}</dd></div>}
									<div><dt>Phone number</dt><dd>{formatPhoneNumber(selectedUser.phone)}</dd></div>
									<div><dt>Account Type</dt><dd>{selectedUser.accountType}</dd></div>
									<div><dt>Status</dt><dd>{selectedUser.status}</dd></div>
								</dl>
							</>
						)
					) : (
						<div className="no-selection">
							<h2>Select an account</h2>
							<p>Choose a result to view its account details.</p>
						</div>
					)}
				</div>
			</section>
			{showSaveConfirmation && (
				<div className="decision-dialog-backdrop">
					<section className="decision-dialog" role="dialog" aria-modal="true" aria-labelledby="save-changes-title">
						<button className="decision-dialog-close" type="button" aria-label="Close save confirmation dialog" onClick={() => setShowSaveConfirmation(false)}>X</button>
						<p className="eyebrow">Confirm changes</p>
						<h2 id="save-changes-title">Save account changes?</h2>
						<p>Are you sure you want to save the updated contact information for {editedUser.firstName} {editedUser.lastName}?</p>
						<div className="decision-dialog-actions">
							<button className="cancel-button" type="button" onClick={() => setShowSaveConfirmation(false)}>Cancel</button>
							<button className="login-button" type="button" onClick={confirmSaveChanges}>Save changes</button>
						</div>
					</section>
				</div>
			)}
		</main>
	);
}

export default UserSearch;
