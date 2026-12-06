import { useState } from "react";
import { Link } from "react-router-dom";
import { CircleCheck } from "lucide-react";

import api from "../services/api";
import { extractErrors } from "../services/errors";

export default function ContactForm({ listing }) {
  const [message, setMessage] = useState(`Hi, is "${listing.title}" still available?`);
  const [state, setState] = useState({ status: "idle", error: "" }); // idle | sending | sent

  async function submit(event) {
    event.preventDefault();
    setState({ status: "sending", error: "" });
    try {
      await api.post("/requests/", { listing: listing.id, message: message.trim() });
      setState({ status: "sent", error: "" });
    } catch (error) {
      const { fields, general } = extractErrors(error);
      setState({ status: "idle", error: fields.listing || fields.message || general });
    }
  }

  if (state.status === "sent") {
    return (
      <div className="panel panel--success">
        <CircleCheck size={22} className="icon-success" />
        <div>
          <strong>Request sent</strong>
          <p className="muted">
            The seller can accept or decline. Your email and phone are shared only if they accept.
          </p>
          <Link to="/requests" className="link-btn">
            View my requests
          </Link>
        </div>
      </div>
    );
  }

  return (
    <form className="panel form" onSubmit={submit}>
      <label className="field" htmlFor="contact-message">
        <span className="field__label">Message to the seller</span>
        <textarea
          id="contact-message"
          className="field__input textarea"
          rows={4}
          maxLength={500}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          required
        />
        <span className="field__hint">{message.length}/500</span>
      </label>
      {state.error && (
        <div className="alert alert--error" role="alert">
          {state.error}
        </div>
      )}
      <button
        type="submit"
        className="btn btn--primary"
        disabled={state.status === "sending" || !message.trim()}
      >
        {state.status === "sending" ? "Sending..." : "Send request"}
      </button>
    </form>
  );
}