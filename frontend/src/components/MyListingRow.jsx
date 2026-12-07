import { useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, Trash2 } from "lucide-react";

import api from "../services/api";
import { extractErrors } from "../services/errors";
import { formatPrice, timeAgo } from "../utils/format";
import CategoryIcon from "./CategoryIcon";

const STATUS_LABELS = { available: "Active", sold: "Sold", unavailable: "Unavailable" };

export default function MyListingRow({ listing, onChanged }) {
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState("");
  const detailsUrl = `/listings/${listing.id}`;

  async function setStatus(status) {
    setBusy(true);
    setError("");
    try {
      await api.patch(`/listings/${listing.id}/`, { status });
      onChanged();
    } catch (requestError) {
      setError(extractErrors(requestError).general || "Could not update the listing.");
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    setError("");
    try {
      await api.delete(`/listings/${listing.id}/`);
      onChanged();
    } catch (requestError) {
      setError(extractErrors(requestError).general || "Could not delete the listing.");
      setBusy(false);
      setConfirming(false);
    }
  }

  return (
    <article className="my-row">
      <Link to={detailsUrl} className="my-row__thumb" aria-label={`View ${listing.title}`}>
        {listing.image ? (
          <img src={listing.image} alt="" loading="lazy" />
        ) : (
          <CategoryIcon slug={listing.category} size={28} />
        )}
      </Link>

      <div className="my-row__main">
        <Link to={detailsUrl} className="my-row__title">
          {listing.title}
        </Link>
        <p className="muted">
          {formatPrice(listing.price)} · Posted {timeAgo(listing.created_at)}
        </p>
        <span className={`status status--${listing.status}`}>{STATUS_LABELS[listing.status]}</span>
      </div>

      <div className="my-row__actions">
        {listing.status === "available" ? (
          <button type="button" className="btn btn--outline btn--sm" disabled={busy} onClick={() => setStatus("sold")}>
            Mark sold
          </button>
        ) : (
          <button type="button" className="btn btn--outline btn--sm" disabled={busy} onClick={() => setStatus("available")}>
            Mark available
          </button>
        )}
        <Link to={`${detailsUrl}/edit`} className="btn btn--outline btn--sm">
          <Pencil size={14} /> Edit
        </Link>
        <button type="button" className="btn btn--ghost btn--sm" disabled={busy} onClick={() => setConfirming(true)}>
          <Trash2 size={14} /> Delete
        </button>
      </div>

      {confirming && (
        <div className="my-row__confirm panel">
          <strong>Delete "{listing.title}"?</strong>
          <p className="muted">This cannot be undone.</p>
          <div className="row">
            <button type="button" className="btn btn--danger btn--sm" disabled={busy} onClick={remove}>
              {busy ? "Deleting..." : "Yes, delete it"}
            </button>
            <button type="button" className="btn btn--outline btn--sm" disabled={busy} onClick={() => setConfirming(false)}>
              Cancel
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="alert alert--error my-row__error" role="alert">
          {error}
        </div>
      )}
    </article>
  );
}