import { useCallback, useEffect, useState } from "react";

import api from "../services/api";

// Loads one listing by id.
export function useListing(id) {
  const [state, setState] = useState({ listing: null, loading: true, notFound: false, error: "" });

  useEffect(() => {
    let cancelled = false;
    setState({ listing: null, loading: true, notFound: false, error: "" });

    api
      .get(`/listings/${id}/`)
      .then(({ data }) => {
        if (!cancelled) setState({ listing: data, loading: false, notFound: false, error: "" });
      })
      .catch((error) => {
        if (cancelled) return;
        const notFound = error.response?.status === 404;
        setState({
          listing: null,
          loading: false,
          notFound,
          error: notFound ? "" : "Could not load this listing.",
        });
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  const setListing = useCallback((updater) => {
    setState((previous) => ({
      ...previous,
      listing: typeof updater === "function" ? updater(previous.listing) : updater,
    }));
  }, []);

  return { ...state, setListing };
}