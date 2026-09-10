import { useNavigate } from "react-router-dom";

function NavigationBar() {
	const navigate = useNavigate();

	return (
		<nav className="top-navigation" aria-label="Main navigation">
			<button type="button" onClick={() => navigate("/administrator")}>Home</button>
			<button type="button" onClick={() => navigate("/add-requests")}>Add</button>
			<button type="button" onClick={() => navigate("/delete-requests")}>Remove</button>
			<button type="button" onClick={() => navigate("/user-search")}>View</button>
			<button type="button" onClick={() => navigate("/")}>Logout</button>
		</nav>
	);
}

export default NavigationBar;