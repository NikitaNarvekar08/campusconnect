import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CircleAlert, CircleCheck } from "lucide-react";

import PageSpinner from "../components/PageSpinner";
import { useAuth } from "../hooks/useAuth";
import api from "../services/api";
import { extractErrors } from "../services/errors";

export default function VerifyEmailPage() {
  const { token } = useParams();
  const { refreshUser } = useAuth();
  const [state, setState] = useState({ status: "verifying", message: "" });

  useEffect(() => {
    let cancelled = false;
    api
      .post("/auth/verify-email/", { token })
      .then(() => {
        if (cancelled) return;
        setState({ status: "success", message: "" });
        refreshUser(); // so the "verify your email" banner disappears
      })
      .catch((error) => {
        if (cancelled) return;
        const { fields, general } = extractErrors(error);
        setState({ status: "error", message: fields.token || general });
      });
    return () => {
      cancelled = true;
    };
  }, [token, refreshUser]);

  if (state.status === "verifying") return <PageSpinner />;

  return (
    <section className="auth-card card center">
      {state.status === "success" ? (
        <>
          <CircleCheck size={48} className="icon-success" />
          <h1>Email verified</h1>
          <p className="muted">You can now sell items and contact sellers.</p>
          <Link to="/" className="btn btn--primary">
            Go to the marketplace
          </Link>
        </>
      ) : (
        <>
          <CircleAlert size={48} className="icon-danger" />
          <h1>We could not verify your email</h1>
          <p className="muted">{state.message}</p>
          <Link to="/" className="btn btn--primary">
            Back to the marketplace
          </Link>
        </>
      )}
    </section>
  );
}