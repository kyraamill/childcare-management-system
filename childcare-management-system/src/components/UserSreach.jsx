import { useState } from "react";
import { useNavigate } from "react-router-dom";

const users = [
	{
		id: "usr-001",
		firstName: "Amelia",
		lastName: "Johnson",
		username: "amelia.johnson",
		email: "amelia.johnson@example.com",
		address: "1428 Maple Street, Springfield, IL 62704",
		phone: "(217) 555-0142",
		accountType: "Caretaker",
		status: "Active",
	},
	{
		id: "usr-002",
		firstName: "Marcus",
		lastName: "Williams",
		username: "marcus.williams",
		email: "marcus.williams@example.com",
		address: "815 Oak Avenue, Springfield, IL 62703",
		phone: "(217) 555-0188",
		accountType: "Guardian",
		status: "Active",
	},
	{
		id: "usr-003",
		firstName: "Sofia",
		lastName: "Martinez",
		username: "sofia.martinez",
		email: "sofia.martinez@example.com",
		address: "2309 Pine Road, Springfield, IL 62704",
		phone: "(217) 555-0164",
		accountType: "Parent",
		status: "Pending",
	},
];

function UserSearch() {
	const navigate = useNavigate();
	const [userAccounts, setUserAccounts] = useState(users);
	const [searchTerm, setSearchTerm] = useState("");
	const [selectedUser, setSelectedUser] = useState(null);
	const [isEditing, setIsEditing] = useState(false);
	const [editedUser, setEditedUser] = useState(null);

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
	}

	function handleEditChange(event) {
		const { name, value } = event.target;
		setEditedUser((currentUser) => ({ ...currentUser, [name]: value }));
	}

	function handleEditSubmit(event) {
		event.preventDefault();
		setUserAccounts((currentUsers) => currentUsers.map((user) => (
			user.id === editedUser.id ? editedUser : user
		)));
		setSelectedUser(editedUser);
		setIsEditing(false);
	}

	function handleEditCancel() {
		setEditedUser(selectedUser ? { ...selectedUser } : null);
		setIsEditing(false);
	}

	return (
		<main className="users-page">
			<header className="users-header">
				<button className="back-button" type="button" onClick={() => navigate("/administrator")}>
					Back to dashboard
				</button>
				<p className="eyebrow">Account directory</p>
				<h1>Find a User Account</h1>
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
								<span className="request-avatar">{user.firstName[0]}{user.lastName[0]}</span>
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
							<form className="user-edit-form" onSubmit={handleEditSubmit}>
								<p className="eyebrow">Edit user account</p>
								<div className="user-edit-fields">
									<label>First name<input name="firstName" value={editedUser.firstName} onChange={handleEditChange} required /></label>
									<label>Last name<input name="lastName" value={editedUser.lastName} onChange={handleEditChange} required /></label>
									<label>Username<input name="username" value={editedUser.username} onChange={handleEditChange} required /></label>
									<label>Email address<input name="email" type="email" value={editedUser.email} onChange={handleEditChange} required /></label>
									<label>Home address<input name="address" value={editedUser.address} onChange={handleEditChange} required /></label>
									<label>Phone number<input name="phone" type="tel" value={editedUser.phone} onChange={handleEditChange} required /></label>
									<label>Account Type<select name="accountType" value={editedUser.accountType} onChange={handleEditChange}><option>Caretaker</option><option>Guardian</option><option>Parent</option></select></label>
									<label>Status<select name="status" value={editedUser.status} onChange={handleEditChange}><option>Active</option><option>Pending</option><option>Inactive</option></select></label>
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
									<button className="edit-user-button" type="button" onClick={() => setIsEditing(true)}>Edit information</button>
								</div>
								<dl className="request-details">
									<div><dt>Email address</dt><dd>{selectedUser.email}</dd></div>
									<div><dt>Home address</dt><dd>{selectedUser.address}</dd></div>
									<div><dt>Phone number</dt><dd>{selectedUser.phone}</dd></div>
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
		</main>
	);
}

export default UserSearch;