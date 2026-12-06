import { useState } from "react";
import { CircleCheck } from "lucide-react";

import api from "../services/api";
import { extractErrors } from "../services/errors";

const REASONS = [
  { value: "spam", label: "Spam" },
  { value: "scam", label: "Scam or fraud" },
  { value: "prohibited", label: "Prohibited item" },
  { value: "inappropriate", label: "Inappropriate content" },
  { value: "misleading", label: "Misleading or wrong details" },
  { value: "other", label: "Other" },
];

export default function ReportForm({ listing }) {
  const [form, setForm] = useState({ reason: "scam", details: "" });
  const [state, setState] = useState({ status: "idle", error: "" }); // idle | sending | sent

  async function submit(event) {
    event.preventDefault();
    setState({ status: "sending", error: "" });
    try {
      await api.post("/reports/", {
        listing: listing.id,
        reason: form.reason,
        details: form.details.trim(),
      });
      setState({ status: "sent", error: "" });
    } catch (error) {
      const { fields, general } = extractErrors(error);
      setState({
        status: "idle",
        error: fields.listing || fields.details || fields.reason || general,
      });
    }
  }

  if (state.status === "sent") {
    return (
      <div className="panel panel--success">
        <CircleCheck size={22} className="icon-success" />
        <div>
          <strong>Thanks for letting us know</strong>
          <p className="muted">A moderator will review this listing.</p>
        </div>
      </div>
    );
  }

  return (
    <form className="panel form" onSubmit={submit}>
      <label className="field" htmlFor="report-reason">
        <span className="field__label">What is wrong with this listing?</span>
        <select
          id="report-reason"
          className="field__input"
          value={form.reason}
          onChange={(event) => setForm({ ...form, reason: event.target.value })}
        >
          {REASONS.map((reason) => (
            <option key={reason.value} value={reason.value}>
              {reason.label}
            </option>
          ))}
        </select>
      </label>
      <label className="field" htmlFor="report-details">
        <span className="field__label">
          Details {form.reason === "other" ? "(required)" : "(optional)"}
        </span>
        <textarea
          id="report-details"
          className="field__input textarea"
          rows={3}
          maxLength={500}
          value={form.details}
          onChange={(event) => setForm({ ...form, details: event.target.value })}
        />
      </label>
      {state.error && (
        <div className="alert alert--error" role="alert">
          {state.error}
        </div>
      )}
      <button type="submit" className="btn btn--primary" disabled={state.status === "sending"}>
        {state.status === "sending" ? "Sending..." : "Send report"}
      </button>
    </form>
  );
}