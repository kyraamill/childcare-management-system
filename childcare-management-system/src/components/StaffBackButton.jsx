import { useNavigate } from "react-router-dom";

function StaffBackButton() {
	const navigate = useNavigate();

	return (
		<button className="back-button" type="button" onClick={() => navigate("/staff")}>
			Back to dashboard
		</button>
	);
}

export default StaffBackButton;
