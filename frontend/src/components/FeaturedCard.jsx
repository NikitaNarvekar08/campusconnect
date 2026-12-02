import { Link } from "react-router-dom";
import { BadgeCheck, MapPin } from "lucide-react";

import { conditionLabel, formatPrice } from "../utils/format";
import CategoryIcon from "./CategoryIcon";

export default function FeaturedCard({ listing }) {
  const detailsUrl = `/listings/${listing.id}`;

  return (
    <aside className="featured" aria-label="Featured listing">
      <Link to={detailsUrl} className="featured__media">
        {listing.image ? (
          <img src={listing.image} alt={listing.title} />
        ) : (
          <span className="product__placeholder">
            <CategoryIcon slug={listing.category} size={56} />
          </span>
        )}
        <span className="product__tag">Featured</span>
      </Link>

      <div className="featured__body">
        <div className="featured__top">
          <span className={`badge badge--${listing.condition}`}>
            {conditionLabel(listing.condition)}
          </span>
          <span className="muted">{listing.category_name}</span>
        </div>
        <h2 className="featured__title">{listing.title}</h2>
        <div className="product__meta">
          <span className="product__seller">
            {listing.seller.full_name || "Student"}
            <BadgeCheck size={15} className="verified" aria-label="Verified student" />
          </span>
          <span className="product__campus">
            <MapPin size={13} /> {listing.campus}
          </span>
        </div>
        <div className="featured__price">{formatPrice(listing.price)}</div>
        <Link to={detailsUrl} className="btn btn--primary">
          View Details
        </Link>
      </div>
    </aside>
  );
}