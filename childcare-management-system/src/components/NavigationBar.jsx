import { useNavigate } from "react-router-dom";

function NavigationBar() {
	const navigate = useNavigate();

	function handleLogout() {
		if (window.confirm("Are you sure you want to log out?")) {
			navigate("/");
		}
	}

	return (
		<nav className="top-navigation" aria-label="Main navigation">
			<button type="button" onClick={() => navigate("/administrator")}>Home</button>
			<button type="button" onClick={() => navigate("/add-requests")}>Add</button>
			<button type="button" onClick={() => navigate("/delete-requests")}>Remove</button>
			<button type="button" onClick={() => navigate("/user-search")}>View</button>
			<button type="button" onClick={handleLogout}>Logout</button>
		</nav>
	);
}

export default NavigationBar;