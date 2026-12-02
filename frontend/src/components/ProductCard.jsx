import { Link } from "react-router-dom";
import { BadgeCheck, Heart, MapPin } from "lucide-react";

import { conditionLabel, formatPrice } from "../utils/format";
import CategoryIcon from "./CategoryIcon";

export default function ProductCard({ listing, onToggleWishlist }) {
  const { id, title, price, image, category, category_name, condition, seller, campus } = listing;
  const detailsUrl = `/listings/${id}`;

  return (
    <article className="product">
      <Link to={detailsUrl} className="product__media" aria-label={`View ${title}`}>
        {image ? (
          <img src={image} alt={title} loading="lazy" />
        ) : (
          <span className="product__placeholder">
            <CategoryIcon slug={category} size={44} />
          </span>
        )}
        <span className="product__tag">{category_name}</span>
        <span className={`badge badge--${condition} product__condition`}>
          {conditionLabel(condition)}
        </span>
      </Link>

      {!listing.is_owner && (
        <button
          type="button"
          className={`wish${listing.is_wishlisted ? " wish--on" : ""}`}
          onClick={() => onToggleWishlist(listing)}
          aria-pressed={listing.is_wishlisted}
          aria-label={listing.is_wishlisted ? "Remove from wishlist" : "Save to wishlist"}
        >
          <Heart size={18} fill={listing.is_wishlisted ? "currentColor" : "none"} />
        </button>
      )}

      <div className="product__body">
        <Link to={detailsUrl} className="product__title">
          {title}
        </Link>
        <div className="product__meta">
          <span className="product__seller">
            {seller.full_name || "Student"}
            <BadgeCheck size={15} className="verified" aria-label="Verified student" />
          </span>
          <span className="product__campus">
            <MapPin size={13} /> {campus}
          </span>
        </div>
        <div className="product__price">{formatPrice(price)}</div>
      </div>
    </article>
  );
}