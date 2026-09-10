import { useState } from "react";
import { useNavigate } from "react-router-dom";

const users = [
	{
		id: "usr-001",
		firstName: "Amelia",
		lastName: "Johnson",
		username: "amelia.johnson",
		email: "amelia.johnson@example.com",
		role: "Parent",
		status: "Active",
	},
	{
		id: "usr-002",
		firstName: "Marcus",
		lastName: "Williams",
		username: "marcus.williams",
		email: "marcus.williams@example.com",
		role: "Guardian",
		status: "Active",
	},
	{
		id: "usr-003",
		firstName: "Sofia",
		lastName: "Martinez",
		username: "sofia.martinez",
		email: "sofia.martinez@example.com",
		role: "Parent",
		status: "Pending",
	},
];

function UserSearch() {
	const navigate = useNavigate();
	const [searchTerm, setSearchTerm] = useState("");
	const [selectedUser, setSelectedUser] = useState(null);

	const matchingUsers = users.filter((user) => {
		const searchableText = `${user.firstName} ${user.lastName} ${user.username} ${user.email}`.toLowerCase();
		return searchableText.includes(searchTerm.trim().toLowerCase());
	});

	function handleSearch(event) {
		event.preventDefault();
		setSelectedUser(matchingUsers[0] || null);
	}

	function handleSearchChange(event) {
		const nextSearchTerm = event.target.value;
		setSearchTerm(nextSearchTerm);

		if (!nextSearchTerm.trim()) {
			setSelectedUser(null);
		}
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
								onClick={() => setSelectedUser(user)}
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
						<>
							<p className="eyebrow">User account</p>
							<h2>{selectedUser.firstName} {selectedUser.lastName}</h2>
							<dl className="request-details">
								<div><dt>Username</dt><dd>@{selectedUser.username}</dd></div>
								<div><dt>Email</dt><dd>{selectedUser.email}</dd></div>
								<div><dt>Role</dt><dd>{selectedUser.role}</dd></div>
								<div><dt>Status</dt><dd>{selectedUser.status}</dd></div>
								<div><dt>Account ID</dt><dd>{selectedUser.id}</dd></div>
							</dl>
						</>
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