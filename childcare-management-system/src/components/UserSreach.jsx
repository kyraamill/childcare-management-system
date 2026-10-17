import { useState } from "react";
import { useNavigate } from "react-router-dom";
import NavigationBar from "./NavigationBar";
import { usStateAbbreviations } from "../data/us-states";

const users = [
	{
		id: "usr-001",
		firstName: "Amelia",
		lastName: "Johnson",
		username: "ajohnson44",
		email: "amelia.johnson@example.com",
		mailingAddress: "1428 Maple Street, Springfield, IL 62704",
		phone: "(217) 555-0142",
		accountType: "Caretaker",
		status: "Active",
	},
	{
		id: "usr-002",
		firstName: "Marcus",
		lastName: "Williams",
		username: "mwilliams51",
		email: "marcus.williams@example.com",
		mailingAddress: "815 Oak Avenue, Springfield, IL 62703",
		phone: "(217) 555-0188",
		accountType: "Staff member",
		status: "Active",
	},
	{
		id: "usr-003",
		firstName: "Sofia",
		lastName: "Martinez",
		username: "smartinez03",
		email: "sofia.martinez@example.com",
		mailingAddress: "2309 Pine Road, Springfield, IL 62704",
		phone: "(217) 555-0164",
		accountType: "Staff member",
		status: "Pending",
	},
];

function formatPhoneNumber(phone) {
	const digits = phone.replace(/\D/g, "");

	if (digits.length !== 10) {
		return phone;
	}

	return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

function extractAddressState(address) {
	return address.match(/,\s*([A-Z]{2})\s+\d{5}(?:-\d{4})?$/)?.[1] || "";
}

function updateAddressState(address, state) {
	return address.replace(/,\s*[A-Z]{2}(?=\s+\d{5}(?:-\d{4})?$)/, `, ${state}`);
}

function UserSearch() {
	const navigate = useNavigate();
	const [userAccounts, setUserAccounts] = useState(users);
	const [searchTerm, setSearchTerm] = useState("");
	const [selectedUser, setSelectedUser] = useState(null);
	const [isEditing, setIsEditing] = useState(false);
	const [editedUser, setEditedUser] = useState(null);
	const [editErrors, setEditErrors] = useState({});
	const [showSaveConfirmation, setShowSaveConfirmation] = useState(false);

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
		setSelectedUser(user);
		setEditedUser(user ? { ...user } : null);
		setIsEditing(false);
		setEditErrors({});
	}

	function handleEditChange(event) {
		const { name, value } = event.target;
		setEditedUser((currentUser) => {
			if (name === "addressState") {
				return { ...currentUser, addressState: value, mailingAddress: updateAddressState(currentUser.mailingAddress, value) };
			}
			if (name === "mailingAddress") {
				return { ...currentUser, mailingAddress: value, addressState: extractAddressState(value) };
			}
			return { ...currentUser, [name]: value };
		});
		setEditErrors((currentErrors) => ({ ...currentErrors, [name]: "" }));
	}

	function startEditing() {
		setEditedUser({ ...selectedUser, addressState: extractAddressState(selectedUser.mailingAddress), phone: formatPhoneNumber(selectedUser.phone) });
		setEditErrors({});
		setIsEditing(true);
	}

	function handleEditSubmit(event) {
		event.preventDefault();
		const nextErrors = {};
		const emailPattern = /^[^\s@]+@[^\s@]+\.com$/i;
		const phoneCharactersPattern = /^[\d\s().-]+$/;

		if (!editedUser.email.trim()) {
			nextErrors.email = "Email address is required.";
		} else if (!emailPattern.test(editedUser.email.trim())) {
			nextErrors.email = "Enter an email address ending in .com, such as name@example.com.";
		}
		if (editedUser.accountType.toLowerCase() === "caretaker" && !editedUser.mailingAddress.trim()) {
			nextErrors.mailingAddress = "Mailing address is required.";
		}
		if (editedUser.accountType.toLowerCase() === "caretaker" && !editedUser.addressState) {
			nextErrors.addressState = "Select a state abbreviation.";
		}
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

	function confirmSaveChanges() {
		const { addressState, ...userToSave } = editedUser;
		setUserAccounts((currentUsers) => currentUsers.map((user) => (
			user.id === editedUser.id ? userToSave : user
		)));
		setSelectedUser(userToSave);
		setIsEditing(false);
		setEditErrors({});
		setShowSaveConfirmation(false);
	}

	function handleEditCancel() {
		setEditedUser(selectedUser ? { ...selectedUser } : null);
		setIsEditing(false);
		setEditErrors({});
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
								placeholder="e.g. amelia or example.com"
							/>
							<button className="login-button user-search-button" type="submit">Search</button>
						</div>
					</form>

					<p className="user-result-count" aria-live="polite">
						{matchingUsers.length} {matchingUsers.length === 1 ? "account" : "accounts"} found
					</p>

					<div className="user-list" role="listbox" aria-label="Matching user accounts">
						{matchingUsers.length > 0 ? matchingUsers.map((user) => (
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
						)) : <p className="empty-queue">No accounts match your search.</p>}
					</div>
				</div>

				<div className="user-details-panel">
					{selectedUser ? (
						isEditing ? (
							<form className="user-edit-form" onSubmit={handleEditSubmit} noValidate>
								<p className="eyebrow">Edit user account</p>
								<div className="user-edit-fields">
									<label>First name<span className="user-readonly-value">{editedUser.firstName}</span></label>
									<label>Last name<span className="user-readonly-value">{editedUser.lastName}</span></label>
									<label>Username<span className="user-readonly-value">{editedUser.username}</span></label>
									<label>Email address *<input name="email" type="email" value={editedUser.email} onChange={handleEditChange} required aria-invalid={Boolean(editErrors.email)} aria-describedby={editErrors.email ? "email-error" : undefined} />{editErrors.email && <span id="email-error" className="edit-field-error">{editErrors.email}</span>}</label>
									{editedUser.accountType.toLowerCase() === "caretaker" && <>
										<label>Mailing address *<input name="mailingAddress" value={editedUser.mailingAddress} onChange={handleEditChange} required aria-invalid={Boolean(editErrors.mailingAddress)} aria-describedby={editErrors.mailingAddress ? "mailing-address-error" : undefined} />{editErrors.mailingAddress && <span id="mailing-address-error" className="edit-field-error">{editErrors.mailingAddress}</span>}</label>
										<label>State *<select name="addressState" value={editedUser.addressState || ""} onChange={handleEditChange} required aria-invalid={Boolean(editErrors.addressState)} aria-describedby={editErrors.addressState ? "address-state-error" : undefined}><option value="">Select state</option>{usStateAbbreviations.map((state) => <option key={state} value={state}>{state}</option>)}</select>{editErrors.addressState && <span id="address-state-error" className="edit-field-error">{editErrors.addressState}</span>}</label>
									</>}
									<label>Phone number *<input name="phone" type="tel" value={editedUser.phone} onChange={handleEditChange} required placeholder="(###)###-####" aria-invalid={Boolean(editErrors.phone)} aria-describedby={editErrors.phone ? "phone-error" : undefined} />{editErrors.phone && <span id="phone-error" className="edit-field-error">{editErrors.phone}</span>}</label>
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