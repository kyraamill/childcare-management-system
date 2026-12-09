// Low-level helper for talking to the Java backend (childmanagement.ApiServer).
// Pages shouldn't call this directly; use the functions in ./index.js instead.

/** Thrown when the backend returns an error. `status` is the HTTP status code (0 = server unreachable). */
export class ApiError extends Error {
	constructor(message, status) {
		super(message);
		this.name = "ApiError";
		this.status = status;
	}
}

function buildUrl(path, query) {
	if (!query) return path;
	const params = new URLSearchParams();
	for (const [key, value] of Object.entries(query)) {
		if (value !== undefined && value !== null && value !== "") params.set(key, value);
	}
	const qs = params.toString();
	return qs ? `${path}?${qs}` : path;
}

/**
 * Sends a request to the backend and returns the parsed JSON response.
 * @param {string} path   e.g. "/api/children"
 * @param {{ method?: string, body?: object, query?: object }} [options]
 */
export async function request(path, { method = "GET", body, query } = {}) {
	let response;
	try {
		response = await fetch(buildUrl(path, query), {
			method,
			headers: body ? { "Content-Type": "application/json" } : undefined,
			body: body ? JSON.stringify(body) : undefined,
			cache: method === "GET" ? "no-store" : "default",
			// Send the SESSION cookie with the request. The pages and /api are on the same site
			// (Vite forwards /api to the Java server), so "same-origin" is enough. This is fetch's
			// default; it's written out here because the session depends on it. See docs/SESSIONS.md.
			credentials: "same-origin",
		});
	} catch {
		throw new ApiError("Could not reach the server. Is the Java API server running?", 0);
	}

	const text = await response.text();
	let data = null;
	if (text) {
		try {
			data = JSON.parse(text);
		} catch {
			// Usually means the Java server isn't running and Vite's proxy returned an HTML error page.
			throw new ApiError("The server sent an unexpected response. Is the Java API server running?", response.status);
		}
	}

	// 401 = the server has no session for this browser (never logged in, logged out, the session
	// expired, or the server restarted). Send the user back to the login page, except for the
	// login requests themselves (/api/login, /api/login/verify, ...), where 401 just means "wrong password".
	if (response.status === 401 && !path.startsWith("/api/login")) {
		sessionStorage.removeItem("currentUser");
		if (window.location.pathname !== "/") window.location.assign("/?expired=1");
	}

	// 403 with passwordChangeRequired = still on a temporary password; the login page asks for a new one.
	if (response.status === 403 && data?.passwordChangeRequired) {
		if (window.location.pathname !== "/") window.location.assign("/?changePassword=1");
	}

	if (!response.ok) {
		throw new ApiError(data?.error ?? `Request failed (${response.status})`, response.status);
	}
	return data;
}
