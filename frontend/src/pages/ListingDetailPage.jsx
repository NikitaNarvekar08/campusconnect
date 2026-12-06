import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { BadgeCheck, ChevronRight, Flag, Heart, MapPin, ShieldCheck } from "lucide-react";

import CategoryIcon from "../components/CategoryIcon";
import ContactForm from "../components/ContactForm";
import OwnerActions from "../components/OwnerActions";
import PageSpinner from "../components/PageSpinner";
import ReportForm from "../components/ReportForm";
import { useAuth } from "../hooks/useAuth";
import { useListing } from "../hooks/useListing";
import api from "../services/api";
import { conditionLabel, formatPrice, timeAgo } from "../utils/format";

export default function ListingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { listing, loading, notFound, error, setListing } = useListing(id);
  const [panel, setPanel] = useState(null); // null | "contact" | "report"

  if (loading) return <PageSpinner />;

  if (notFound || error || !listing) {
    return (
      <section className="card state">
        <h1 className="page-title">{notFound ? "Listing not found" : "Something went wrong"}</h1>
        <p className="muted">
          {notFound
            ? "This listing may have been removed or hidden."
            : error || "Please try again in a moment."}
        </p>
        <Link to="/" className="btn btn--primary">
          Back to the marketplace
        </Link>
      </section>
    );
  }

  const available = listing.status === "available";

  // Actions that need a login send logged-out visitors to /login and bring them back.
  function requireLogin(action) {
    if (!user) {
      navigate("/login", { state: { from: location } });
      return;
    }
    action();
  }

  function togglePanel(name) {
    requireLogin(() => setPanel(panel === name ? null : name));
  }

  function toggleWishlist() {
    requireLogin(() => {
      const next = !listing.is_wishlisted;
      setListing((current) => ({ ...current, is_wishlisted: next }));
      const request = next
        ? api.post("/wishlist/", { listing: listing.id })
        : api.delete(`/wishlist/${listing.id}/`);
      request.catch(() => setListing((current) => ({ ...current, is_wishlisted: !next })));
    });
  }

  const notVerified = (
    <div className="alert alert--warn">
      Verify your college email first. Use the <strong>Resend email</strong> button in the yellow
      bar at the top of the page.
    </div>
  );

  return (
    <div className="detail">
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/">Marketplace</Link>
        <ChevronRight size={16} />
        <Link to={`/?category=${listing.category}`}>{listing.category_name}</Link>
        <ChevronRight size={16} />
        <span className="breadcrumb__current">{listing.title}</span>
      </nav>

      <div className="detail__grid">
        <div className="detail__media">
          {listing.image ? (
            <img src={listing.image} alt={listing.title} />
          ) : (
            <span className="product__placeholder">
              <CategoryIcon slug={listing.category} size={72} />
            </span>
          )}
          {!available && (
            <span className="detail__ribbon">{listing.status === "sold" ? "Sold" : "Unavailable"}</span>
          )}
        </div>

        <div className="detail__info card">
          <div className="detail__badges">
            <span className={`badge badge--${listing.condition}`}>
              {conditionLabel(listing.condition)}
            </span>
            <span className="badge">{listing.category_name}</span>
          </div>

          <h1 className="detail__title">{listing.title}</h1>
          <div className="detail__price">{formatPrice(listing.price)}</div>
          <p className="muted detail__posted">
            Posted {timeAgo(listing.created_at)} <span aria-hidden="true">·</span>{" "}
            <MapPin size={14} /> {listing.campus}
          </p>

          {!available && (
            <div className="alert alert--info">
              {listing.status === "sold"
                ? "This item has been sold."
                : "This item is currently unavailable."}
            </div>
          )}

          <div className="seller-card">
            <span className="avatar avatar--static">
              {(listing.seller.full_name || "S").charAt(0).toUpperCase()}
            </span>
            <div>
              <strong className="seller-card__name">
                {listing.seller.full_name || "Student"}
                <BadgeCheck size={16} className="verified" aria-label="Verified student" />
              </strong>
              <span className="muted">Verified student at {listing.campus}</span>
            </div>
          </div>

          <div className="detail__section">
            <h2>Description</h2>
            <p className="detail__description">{listing.description}</p>
          </div>

          {listing.is_owner ? (
            <OwnerActions listing={listing} onChange={setListing} />
          ) : (
            <div className="detail__actions">
              <div className="row">
                <button
                  type="button"
                  className="btn btn--primary"
                  disabled={!available}
                  onClick={() => togglePanel("contact")}
                >
                  Contact seller
                </button>
                <button
                  type="button"
                  className={`btn btn--outline${listing.is_wishlisted ? " btn--saved" : ""}`}
                  onClick={toggleWishlist}
                  aria-pressed={listing.is_wishlisted}
                >
                  <Heart size={18} fill={listing.is_wishlisted ? "currentColor" : "none"} />
                  {listing.is_wishlisted ? "Saved" : "Save"}
                </button>
              </div>

              {panel === "contact" &&
                (user?.is_email_verified ? <ContactForm listing={listing} /> : notVerified)}

              <p className="muted detail__privacy">
                <ShieldCheck size={16} /> Your email and phone are shared only if the seller accepts
                your request.
              </p>

              <button type="button" className="link-btn link-btn--muted" onClick={() => togglePanel("report")}>
                <Flag size={14} /> Report this listing
              </button>

              {panel === "report" &&
                (user?.is_email_verified ? <ReportForm listing={listing} /> : notVerified)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}