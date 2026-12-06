import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";

import api from "../services/api";
import { extractErrors } from "../services/errors";

export default function OwnerActions({ listing, onChange }) {
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [confirming, setConfirming] = useState(false);

  async function setStatus(status) {
    setBusy(true);
    setError("");
    try {
      const { data } = await api.patch(`/listings/${listing.id}/`, { status });
      onChange(data);
    } catch (requestError) {
      setError(extractErrors(requestError).general || "Could not update the listing.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    setError("");
    try {
      await api.delete(`/listings/${listing.id}/`);
      navigate("/");
    } catch (requestError) {
      setError(extractErrors(requestError).general || "Could not delete the listing.");
      setBusy(false);
      setConfirming(false);
    }
  }

  return (
    <div className="owner-actions">
      <p className="muted">This is your listing.</p>
      <div className="row">
        {listing.status === "available" ? (
          <>
            <button type="button" className="btn btn--primary" disabled={busy} onClick={() => setStatus("sold")}>
              Mark as sold
            </button>
            <button type="button" className="btn btn--outline" disabled={busy} onClick={() => setStatus("unavailable")}>
              Mark unavailable
            </button>
          </>
        ) : (
          <button type="button" className="btn btn--accent" disabled={busy} onClick={() => setStatus("available")}>
            Mark as available
          </button>
        )}
        <Link to={`/listings/${listing.id}/edit`} className="btn btn--outline">
          <Pencil size={16} /> Edit
        </Link>
        {!confirming && (
          <button type="button" className="btn btn--ghost" disabled={busy} onClick={() => setConfirming(true)}>
            <Trash2 size={16} /> Delete
          </button>
        )}
      </div>

      {confirming && (
        <div className="panel">
          <strong>Delete this listing?</strong>
          <p className="muted">This cannot be undone. Requests and saves for it are removed too.</p>
          <div className="row">
            <button type="button" className="btn btn--danger" disabled={busy} onClick={remove}>
              {busy ? "Deleting..." : "Yes, delete it"}
            </button>
            <button type="button" className="btn btn--outline" disabled={busy} onClick={() => setConfirming(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert--error" role="alert">
          {error}
        </div>
      )}
    </div>
  );
}