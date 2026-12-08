import { useState } from "react";
import { useNavigate } from "react-router-dom";
import StaffNavigationBar from "./StaffNavigationBar";
import MedicationList from "./MedicationList";
import LoadState from "./LoadState";
import { formatChildGroup } from "../data/child-groups";
import { loadAllChildren } from "../api/records";
import { useApiData } from "../api/useApiData";

function StaffChildSearch() {
	const childrenPerPage = 10;
	const navigate = useNavigate();
	const [searchTerm, setSearchTerm] = useState("");
	const [selectedChild, setSelectedChild] = useState(null);
	const [currentPage, setCurrentPage] = useState(0);
	//every child in the database (archived ones show status "Archived"), with today's attendance status
	const { data, isLoading, error } = useApiData(() => loadAllChildren({ includeArchived: true }), []);
	const childRecords = data?.children ?? [];

	const matchingChildren = childRecords.filter((child) => {
		const searchableText = `${child.firstName} ${child.lastName} ${child.dateOfBirth} ${child.group}`.toLowerCase();
		return searchableText.includes(searchTerm.trim().toLowerCase());
	});

	function handleSearch(event) {
		event.preventDefault();
		setSelectedChild(matchingChildren[0] || null);
	}

	function handleSearchChange(event) {
		const nextSearchTerm = event.target.value;
		setSearchTerm(nextSearchTerm);
		setCurrentPage(0);

		if (!nextSearchTerm.trim()) {
			setSelectedChild(null);
		}
	}

	const pageCount = Math.ceil(matchingChildren.length / childrenPerPage);
	const visibleChildren = matchingChildren.slice(
		currentPage * childrenPerPage,
		(currentPage + 1) * childrenPerPage,
	);
	const firstVisibleChild = currentPage * childrenPerPage + 1;
	const lastVisibleChild = Math.min((currentPage + 1) * childrenPerPage, matchingChildren.length);

	return (
		<main className="users-page users-page--staff">
			<StaffNavigationBar />
			<header className="users-header">
				<button className="back-button" type="button" onClick={() => navigate("/staff")}>
					Back to dashboard
				</button>
				<p className="eyebrow">Child directory</p>
				<h1 className="admin-main-text">View and search children</h1>
				<p>Search by child first name, last name, date of birth, or group.</p>
			</header>

			<section className="users-workspace" aria-label="Child search workspace">
				<div className="user-search-panel">
					<form className="user-search-form" onSubmit={handleSearch}>
						<label htmlFor="child-search">Search children</label>
						<div className="user-search-controls">
							<input
								id="child-search"
								type="search"
								value={searchTerm}
								onChange={handleSearchChange}
								placeholder="e.g. Emma or Blue Cubs"
							/>
							<button className="login-button user-search-button" type="submit">Search</button>
						</div>
					</form>

					<p className="user-result-count" aria-live="polite">
						{matchingChildren.length} {matchingChildren.length === 1 ? "child" : "children"} found
					</p>

					<div className="user-list" role="listbox" aria-label="Matching children">
						<LoadState isLoading={isLoading} error={error} what="children" />
						{!isLoading && !error && (matchingChildren.length > 0 ? visibleChildren.map((child) => (
							<button
								className={`user-list-item ${selectedChild?.id === child.id ? "selected" : ""}`}
								key={child.id}
								type="button"
								onClick={() => setSelectedChild(child)}
								role="option"
								aria-selected={selectedChild?.id === child.id}
							>
								<span className="request-avatar request-avatar--staff-member">{child.firstName[0]}{child.lastName[0]}</span>
								<span className="request-list-copy">
									<strong>{child.firstName} {child.lastName}</strong>
								</span>
							</button>
						)) : <p className="empty-queue">No children match your search.</p>)}
					</div>
					{!isLoading && !error && pageCount > 1 && (
						<nav className="user-list-pagination" aria-label="Child search result pages">
							<button
								className="user-list-page-button"
								type="button"
								onClick={() => setCurrentPage((page) => page - 1)}
								disabled={currentPage === 0}
								aria-label="Show previous children"
							>
								← Previous
							</button>
							<span aria-live="polite">
								Showing {firstVisibleChild}–{lastVisibleChild} of {matchingChildren.length}
							</span>
							<button
								className="user-list-page-button"
								type="button"
								onClick={() => setCurrentPage((page) => page + 1)}
								disabled={currentPage >= pageCount - 1}
								aria-label="Show more children"
							>
								Next →
							</button>
						</nav>
					)}
				</div>

				<div className="user-details-panel">
					{selectedChild ? (
						<>
							<p className="eyebrow">Child record</p>
							<div className="user-details-heading">
								<h2>{selectedChild.firstName} {selectedChild.lastName}</h2>
							</div>
							<dl className="request-details">
								<div><dt>First name</dt><dd>{selectedChild.firstName}</dd></div>
								<div><dt>Last name</dt><dd>{selectedChild.lastName}</dd></div>
								<div><dt>Date of birth</dt><dd>{selectedChild.dateOfBirth}</dd></div>
								<div><dt>Group</dt><dd>{formatChildGroup(selectedChild)}</dd></div>
								<div><dt>Primary caretaker first name</dt><dd>{selectedChild.primaryCaretakerFirstName}</dd></div>
								<div><dt>Primary caretaker last name</dt><dd>{selectedChild.primaryCaretakerLastName}</dd></div>
								<div><dt>Other caretakers</dt><dd>{selectedChild.otherCaretakers.length > 0 ? selectedChild.otherCaretakers.join(", ") : "None listed"}</dd></div>
								<div><dt>Status</dt><dd>{selectedChild.status}</dd></div>
							</dl>
							<MedicationList medications={selectedChild.medications} />
							<button className="login-button" type="button" onClick={() => navigate(`/staff/payments?child=${encodeURIComponent(`${selectedChild.firstName} ${selectedChild.lastName}`)}`)}>
								View payments
							</button>
						</>
					) : (
						<div className="no-selection">
							<h2>Select a child</h2>
							<p>Choose a matching result to view the child record.</p>
						</div>
					)}
				</div>
			</section>
		</main>
	);
}

export default StaffChildSearch;
