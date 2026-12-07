import { useCallback, useEffect, useState } from "react";

import api from "../services/api";

// Loads one page of listings for a query string like "category=books&page=2".
// A newer query cancels the older request, so a slow answer can never overwrite a fresh one.
export function useListings(queryString, endpoint = "/listings/") {
  const [state, setState] = useState({ data: null, loading: true, error: "" });
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((previous) => ({ ...previous, loading: true, error: "" }));

    api
      .get(`${endpoint}?${queryString}`, { signal: controller.signal })
      .then(({ data }) => setState({ data, loading: false, error: "" }))
      .catch((error) => {
        if (error.code === "ERR_CANCELED" || error.name === "CanceledError") return;
        const message =
          error.response?.status === 400
            ? "Some of the filters are not valid."
            : "Could not load listings.";
        setState((previous) => ({ ...previous, loading: false, error: message }));
      });

    return () => controller.abort();
  }, [queryString, endpoint, reloadKey]);

  const setData = useCallback((updater) => {
    setState((previous) => ({ ...previous, data: updater(previous.data) }));
  }, []);
  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  return { ...state, setData, reload };
}