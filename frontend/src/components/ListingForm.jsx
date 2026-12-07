import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ImagePlus, RotateCcw, Trash2 } from "lucide-react";

import { CONDITIONS } from "../utils/format";
import FormField from "./FormField";

const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];

export const EMPTY_LISTING = {
  title: "",
  description: "",
  price: "",
  condition: "good",
  category: "",
};

function PhotoPicker({ currentImage, photo, removed, error, onPick, onRemove, onUndo }) {
  const preview = useMemo(() => (photo ? URL.createObjectURL(photo) : null), [photo]);
  useEffect(
    () => () => {
      if (preview) URL.revokeObjectURL(preview);
    },
    [preview]
  );

  const shown = preview || (removed ? null : currentImage);
  const canRemove = Boolean(photo || (currentImage && !removed));

  return (
    <div className="photo-picker">
      <div className="photo-picker__frame">
        {shown ? (
          <img src={shown} alt="Listing preview" />
        ) : (
          <div className="photo-picker__empty">
            <ImagePlus size={40} />
            <span>No photo yet</span>
            <span className="muted">JPEG, PNG or WebP, up to 5 MB</span>
          </div>
        )}
      </div>

      <div className="row">
        <label className="btn btn--outline btn--sm">
          <ImagePlus size={16} /> {shown ? "Replace photo" : "Choose photo"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(event) => {
              onPick(event.target.files?.[0]);
              event.target.value = ""; // lets you pick the same file again
            }}
          />
        </label>
        {canRemove && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={onRemove}>
            <Trash2 size={16} /> Remove
          </button>
        )}
        {removed && !photo && (
          <button type="button" className="btn btn--ghost btn--sm" onClick={onUndo}>
            <RotateCcw size={16} /> Undo
          </button>
        )}
      </div>

      {error && (
        <p className="field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export default function ListingForm({
  initial = EMPTY_LISTING,
  categories,
  currentImage = null,
  submitLabel,
  cancelTo,
  submitting,
  disabled = false,
  errors,
  onSubmit,
}) {
  const [values, setValues] = useState(initial);
  const [photo, setPhoto] = useState(null);
  const [removePhoto, setRemovePhoto] = useState(false);
  const [photoError, setPhotoError] = useState("");
  const [clientErrors, setClientErrors] = useState({});

  const fieldErrors = { ...clientErrors, ...errors.fields };

  function update(event) {
    const { name, value } = event.target;
    setValues({ ...values, [name]: value });
    setClientErrors({ ...clientErrors, [name]: undefined });
  }

  function pickPhoto(file) {
    if (!file) return;
    if (!PHOTO_TYPES.includes(file.type)) {
      setPhotoError("Choose a JPEG, PNG or WebP image.");
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      setPhotoError("The photo must be 5 MB or smaller.");
      return;
    }
    setPhotoError("");
    setPhoto(file);
    setRemovePhoto(false);
  }

  function handleSubmit(event) {
    event.preventDefault();
    const problems = {};
    if (!values.title.trim()) problems.title = "Enter a title.";
    if (!values.category) problems.category = "Choose a category.";
    const price = Number(values.price);
    if (values.price === "" || Number.isNaN(price) || price < 0) {
      problems.price = "Enter a valid price (0 or more).";
    }
    if (!values.description.trim()) problems.description = "Describe the item.";

    setClientErrors(problems);
    if (Object.keys(problems).length > 0) return;
    onSubmit({ ...values, photo, removePhoto });
  }

  return (
    <form className="sell-form" onSubmit={handleSubmit} noValidate>
      {errors.general && (
        <div className="alert alert--error" role="alert">
          {errors.general}
        </div>
      )}

      <div className="sell-grid">
        <section className="card stack">
          <h2>Photo</h2>
          <PhotoPicker
            currentImage={currentImage}
            photo={photo}
            removed={removePhoto}
            error={photoError || errors.fields.photo}
            onPick={pickPhoto}
            onRemove={() => (photo ? setPhoto(null) : setRemovePhoto(true))}
            onUndo={() => setRemovePhoto(false)}
          />
        </section>

        <section className="card stack">
          <h2>Details</h2>

          <FormField
            label="Title"
            name="title"
            value={values.title}
            onChange={update}
            error={fieldErrors.title}
            maxLength={150}
            placeholder="e.g. Engineering Mathematics, 10th edition"
          />

          <div className="field-row">
            <label className="field" htmlFor="category">
              <span className="field__label">Category</span>
              <select
                id="category"
                name="category"
                className={`field__input${fieldErrors.category ? " field__input--error" : ""}`}
                value={values.category}
                onChange={update}
              >
                <option value="">Choose a category</option>
                {categories.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </select>
              {fieldErrors.category && <span className="field__error">{fieldErrors.category}</span>}
            </label>

            <label className="field" htmlFor="condition">
              <span className="field__label">Condition</span>
              <select
                id="condition"
                name="condition"
                className="field__input"
                value={values.condition}
                onChange={update}
              >
                {CONDITIONS.map((condition) => (
                  <option key={condition.value} value={condition.value}>
                    {condition.label}
                  </option>
                ))}
              </select>
              {fieldErrors.condition && <span className="field__error">{fieldErrors.condition}</span>}
            </label>
          </div>

          <FormField
            label="Price (₹)"
            name="price"
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            value={values.price}
            onChange={update}
            error={fieldErrors.price}
            hint="Enter 0 if you are giving it away"
          />

          <label className="field" htmlFor="description">
            <span className="field__label">Description</span>
            <textarea
              id="description"
              name="description"
              className={`field__input textarea${fieldErrors.description ? " field__input--error" : ""}`}
              rows={6}
              value={values.description}
              onChange={update}
              placeholder="Condition, edition, what is included, why you are selling..."
            />
            {fieldErrors.description && (
              <span className="field__error">{fieldErrors.description}</span>
            )}
          </label>

          <div className="row">
            <button type="submit" className="btn btn--primary" disabled={submitting || disabled}>
              {submitting ? "Saving..." : submitLabel}
            </button>
            <Link to={cancelTo} className="btn btn--ghost">
              Cancel
            </Link>
          </div>
        </section>
      </div>
    </form>
  );
}