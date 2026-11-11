import { useId } from "react";

function MedicationList({ medications = [], compact = false }) {
	const headingId = useId();

	return (
		<section className={`child-medications ${compact ? "child-medications--compact" : ""}`} aria-labelledby={headingId}>
			<div className="child-medications-heading">
				<h3 id={headingId}>Medications</h3>
				<span className="child-medications-count">{medications.length}</span>
			</div>
			{medications.length > 0 ? (
				<ul className="child-medication-list">
					{medications.map((medication) => (
						<li className="child-medication-card" key={medication.id}>
							<div className="child-medication-header">
								<span className="child-medication-icon" aria-hidden="true">℞</span>
								<strong className="child-medication-name">{medication.name}</strong>
							</div>
							<dl className="child-medication-details">
								<div className="child-medication-row">
									<dt>Dosage</dt>
									<dd>{medication.dosage}</dd>
								</div>
								<div className="child-medication-row">
									<dt>Directions</dt>
									<dd>{medication.directions}</dd>
								</div>
								<div className="child-medication-row">
									<dt>Notes</dt>
									<dd className={medication.notes ? "" : "child-medication-empty"}>{medication.notes || "None"}</dd>
								</div>
							</dl>
						</li>
					))}
				</ul>
			) : <p className="child-medications-none">No medications listed.</p>}
		</section>
	);
}

export default MedicationList;
