import { useState } from "react";
import { useNavigate } from "react-router-dom";

import ListingForm from "../components/ListingForm";
import { useAuth } from "../hooks/useAuth";
import { useLookups } from "../hooks/useLookups";
import api from "../services/api";
import { extractErrors } from "../services/errors";
import { uploadListingPhoto } from "../services/listings";

const NO_ERRORS = { fields: {}, general: "" };

export default function SellPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { categories } = useLookups();
  const [errors, setErrors] = useState(NO_ERRORS);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(values) {
    setSubmitting(true);
    setErrors(NO_ERRORS);

    // Step 1: create the listing.
    let listing;
    try {
      const { data } = await api.post("/listings/", {
        title: values.title.trim(),
        description: values.description.trim(),
        price: values.price,
        condition: values.condition,
        category: values.category,
      });
      listing = data;
    } catch (error) {
      setErrors(extractErrors(error));
      setSubmitting(false);
      return;
    }

    // Step 2: add the photo. If the server rejects it, the listing still exists,
    // so we continue on the edit page where the photo can be fixed.
    if (values.photo) {
      try {
        await uploadListingPhoto(listing.id, values.photo);
      } catch (error) {
        const { fields, general } = extractErrors(error);
        navigate(`/listings/${listing.id}/edit`, {
          replace: true,
          state: {
            notice: `Your listing was created, but the photo could not be added: ${
              fields.image || general
            }`,
          },
        });
        return;
      }
    }

    navigate(`/listings/${listing.id}`, { replace: true });
  }

  return (
    <div className="stack">
      <div>
        <h1 className="page-title">Sell an item</h1>
        <p className="muted">Give your campus essentials a second life.</p>
      </div>

      {!user.is_email_verified && (
        <div className="alert alert--warn">
          Verify your college email before listing an item. Use the <strong>Resend email</strong>{" "}
          button in the yellow bar at the top of the page.
        </div>
      )}

      <ListingForm
        categories={categories}
        submitLabel="Publish listing"
        cancelTo="/"
        submitting={submitting}
        disabled={!user.is_email_verified}
        errors={errors}
        onSubmit={handleSubmit}
      />
    </div>
  );
}