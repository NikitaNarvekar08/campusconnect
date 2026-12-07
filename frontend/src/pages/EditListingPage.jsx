import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";

import ListingForm from "../components/ListingForm";
import PageSpinner from "../components/PageSpinner";
import { useListing } from "../hooks/useListing";
import { useLookups } from "../hooks/useLookups";
import api from "../services/api";
import { extractErrors } from "../services/errors";
import { removeListingPhoto, uploadListingPhoto } from "../services/listings";

const NO_ERRORS = { fields: {}, general: "" };

export default function EditListingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { categories } = useLookups();
  const { listing, loading, notFound, error } = useListing(id);
  const [errors, setErrors] = useState(NO_ERRORS);
  const [submitting, setSubmitting] = useState(false);

  if (loading) return <PageSpinner />;

  if (notFound || error || !listing || !listing.is_owner) {
    return (
      <section className="card state">
        <h1 className="page-title">
          {listing && !listing.is_owner ? "You can only edit your own listings" : "Listing not found"}
        </h1>
        <Link to="/my-listings" className="btn btn--primary">
          Go to my listings
        </Link>
      </section>
    );
  }

  async function handleSubmit(values) {
    setSubmitting(true);
    setErrors(NO_ERRORS);

    try {
      await api.patch(`/listings/${id}/`, {
        title: values.title.trim(),
        description: values.description.trim(),
        price: values.price,
        condition: values.condition,
        category: values.category,
      });
    } catch (requestError) {
      setErrors(extractErrors(requestError));
      setSubmitting(false);
      return;
    }

    try {
      if (values.photo) {
        await uploadListingPhoto(id, values.photo);
      } else if (values.removePhoto && listing.image) {
        await removeListingPhoto(id);
      }
    } catch (requestError) {
      const { fields, general } = extractErrors(requestError);
      setErrors({ fields: { photo: fields.image || general }, general: "" });
      setSubmitting(false);
      return;
    }

    navigate(`/listings/${id}`);
  }

  const initial = {
    title: listing.title,
    description: listing.description,
    price: listing.price,
    condition: listing.condition,
    category: listing.category,
  };

  return (
    <div className="stack">
      <div>
        <h1 className="page-title">Edit listing</h1>
        <p className="muted">{listing.title}</p>
      </div>

      {location.state?.notice && <div className="alert alert--warn">{location.state.notice}</div>}

      <ListingForm
        initial={initial}
        categories={categories}
        currentImage={listing.image}
        submitLabel="Save changes"
        cancelTo={`/listings/${id}`}
        submitting={submitting}
        errors={errors}
        onSubmit={handleSubmit}
      />
    </div>
  );
}