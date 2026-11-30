// Shows "Loading…" or an error message while a page's data comes from the backend.
// Renders nothing once the data has loaded.
function LoadState({ isLoading, error, what = "data" }) {
	if (isLoading) return <p className="empty-queue" role="status">Loading {what}…</p>;
	if (error) return <p className="field-error" role="alert">Could not load {what}: {error}</p>;
	return null;
}

export default LoadState;
