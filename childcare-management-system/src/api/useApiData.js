import { useCallback, useEffect, useState } from "react";

/**
 * Loads data from the backend when a page opens.
 *
 *   const { data, isLoading, error, reload } = useApiData(() => api.children.getAll(), []);
 *
 * @param loader  function returning a Promise (usually an api.* call)
 * @param deps    values that, when they change, should load the data again
 * @returns data (null until loaded), isLoading, error (message string or ""), and reload()
 *          to fetch again after saving a change
 */
export function useApiData(loader, deps) {
	const [data, setData] = useState(null);
	const [error, setError] = useState("");
	const [isLoading, setIsLoading] = useState(true);
	const [version, setVersion] = useState(0);

	useEffect(() => {
		let ignore = false; // stops a slow response from updating the page after it has closed
		loader()
			.then((result) => {
				if (ignore) return;
				setData(result);
				setError("");
			})
			.catch((loadError) => {
				if (!ignore) setError(loadError.message);
			})
			.finally(() => {
				if (!ignore) setIsLoading(false);
			});
		return () => { ignore = true; };
		// eslint-disable-next-line react-hooks/exhaustive-deps -- the caller lists the loader's inputs in deps
	}, [...deps, version]);

	const reload = useCallback(() => {
		setIsLoading(true);
		setVersion((current) => current + 1);
	}, []);

	return { data, isLoading, error, reload };
}
