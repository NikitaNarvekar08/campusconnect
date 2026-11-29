import { Navigate, Outlet, useLocation } from "react-router-dom";

import { useAuth } from "../hooks/useAuth";
import PageSpinner from "./PageSpinner";

// Wraps the login and register pages: a logged-in student is sent on to where they were headed.
export default function GuestRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <PageSpinner />;
  if (user) return <Navigate to={location.state?.from?.pathname || "/"} replace />;
  return <Outlet />;
}