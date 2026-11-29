import { useState } from "react";
import { MailWarning } from "lucide-react";

import { useAuth } from "../hooks/useAuth";
import api from "../services/api";
import { extractErrors } from "../services/errors";

export default function VerifyBanner() {
  const { user } = useAuth();
  const [state, setState] = useState("idle"); // idle | sending | sent | error
  const [message, setMessage] = useState("");

  if (!user || user.is_email_verified) return null;

  async function resend() {
    setState("sending");
    try {
      await api.post("/auth/resend-verification/");
      setState("sent");
    } catch (error) {
      setMessage(extractErrors(error).general || "Could not send the email.");
      setState("error");
    }
  }

  return (
    <div className="banner">
      <div className="banner__inner container">
        <MailWarning size={20} />
        <span>
          {state === "sent"
            ? "Verification email sent. Open the link in it to finish."
            : state === "error"
              ? message
              : "Verify your college email to sell items and contact sellers."}
        </span>
        {state !== "sent" && (
          <button
            type="button"
            className="btn btn--outline btn--sm"
            onClick={resend}
            disabled={state === "sending"}
          >
            {state === "sending" ? "Sending..." : "Resend email"}
          </button>
        )}
      </div>
    </div>
  );
}