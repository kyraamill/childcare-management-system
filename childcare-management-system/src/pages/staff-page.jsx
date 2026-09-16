import { useNavigate } from "react-router-dom";
import StaffNavigationBar from "../components/StaffNavigationBar";

const staffOptions = [
	{ path: "/staff/admit", label: "Admit a child", description: "Add a child to today's present roster.", accent: "indigo" },
	{ path: "/staff/remove", label: "Remove a child", description: "Remove a child from today's roster.", accent: "watermelon" },
	{ path: "/staff/attendance", label: "Drop-off and pick-up", description: "Verify attendance with an authorized caretaker.", accent: "turquoise" },
];

function StaffPage() {
	const navigate = useNavigate();

	return (
		<main className="staff-page">
			<StaffNavigationBar />
			<header className="staff-header">
				<p className="eyebrow">Smart Children</p>
				<h1 className="admin-main-text">Staff dashboard</h1>
				<p>Manage the daily roster and verify every authorized handoff.</p>
			</header>

			<section className="staff-menu" aria-label="Staff functions">
				{staffOptions.map((option) => (
					<button className={`staff-menu-button staff-menu-button--${option.accent}`} key={option.path} type="button" onClick={() => navigate(option.path)}>
						<strong>{option.label}</strong>
						<span>{option.description}</span>
					</button>
				))}
			</section>
		</main>
	);
}

export default StaffPage;