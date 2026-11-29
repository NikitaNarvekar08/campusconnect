import { useCallback, useEffect, useMemo, useState } from "react";

import api from "../services/api";
import { clearTokens, getAccessToken, getRefreshToken, setTokens } from "../services/tokens";
import { AuthContext } from "./authContext";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(Boolean(getAccessToken() || getRefreshToken()));

  const loadUser = useCallback(async () => {
    try {
      const { data } = await api.get("/auth/me/");
      setUser(data);
      return data;
    } catch {
      clearTokens();
      setUser(null);
      return null;
    }
  }, []);

  // On first load, restore the session if tokens are stored.
  useEffect(() => {
    if (!getAccessToken() && !getRefreshToken()) {
      return;
    }
    loadUser().finally(() => setLoading(false));
  }, [loadUser]);

  // The API client fires this when a token refresh fails for good.
  useEffect(() => {
    const onLogout = () => setUser(null);
    window.addEventListener("auth:logout", onLogout);
    return () => window.removeEventListener("auth:logout", onLogout);
  }, []);

  const login = useCallback(
    async (email, password) => {
      const { data } = await api.post("/auth/login/", { email, password });
      setTokens(data);
      return loadUser();
    },
    [loadUser]
  );

  const register = useCallback(
    async (form) => {
      await api.post("/auth/register/", form);
      return login(form.email, form.password);
    },
    [login]
  );

  const logout = useCallback(async () => {
    const refresh = getRefreshToken();
    try {
      if (refresh) {
        await api.post("/auth/logout/", { refresh }); // blacklists the refresh token
      }
    } catch {
      // the token may already be invalid; we clear the session either way
    }
    clearTokens();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, logout, refreshUser: loadUser }),
    [user, loading, login, register, logout, loadUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}