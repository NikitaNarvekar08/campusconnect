import { useEffect, useState } from "react";

import api from "../services/api";

// Categories and campuses, used to build the filter sidebar.
export function useLookups() {
  const [lookups, setLookups] = useState({ categories: [], campuses: [] });

  useEffect(() => {
    let cancelled = false;
    Promise.all([api.get("/categories/"), api.get("/campuses/")])
      .then(([categories, campuses]) => {
        if (!cancelled) setLookups({ categories: categories.data, campuses: campuses.data });
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return lookups;
}