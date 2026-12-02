import { useState } from "react";
import { X } from "lucide-react";

import { CONDITIONS } from "../utils/format";

const PRICE_PRESETS = [
  { label: "Under ₹500", min: "", max: "500" },
  { label: "₹500 to ₹2,000", min: "500", max: "2000" },
  { label: "Above ₹2,000", min: "2000", max: "" },
];

function CheckGroup({ title, options, selected, onToggle }) {
  return (
    <fieldset className="filter-group">
      <legend>{title}</legend>
      {options.map((option) => (
        <label key={option.value} className="check">
          <input
            type="checkbox"
            checked={selected.includes(option.value)}
            onChange={() => onToggle(option.value)}
          />
          <span>{option.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

function PriceFilter({ min, max, onApply }) {
  const [form, setForm] = useState({ min, max });
  const update = (event) => setForm({ ...form, [event.target.name]: event.target.value });

  function submit(event) {
    event.preventDefault();
    onApply(form.min, form.max);
  }

  return (
    <fieldset className="filter-group">
      <legend>Price (₹)</legend>
      <form onSubmit={submit} className="price-form">
        <input
          name="min"
          type="number"
          min="0"
          inputMode="numeric"
          placeholder="Min"
          value={form.min}
          onChange={update}
          aria-label="Minimum price"
        />
        <span className="muted">to</span>
        <input
          name="max"
          type="number"
          min="0"
          inputMode="numeric"
          placeholder="Max"
          value={form.max}
          onChange={update}
          aria-label="Maximum price"
        />
        <button type="submit" className="btn btn--outline btn--sm">
          Go
        </button>
      </form>
      <div className="chips">
        {PRICE_PRESETS.map((preset) => (
          <button
            key={preset.label}
            type="button"
            className={`chip${min === preset.min && max === preset.max ? " chip--active" : ""}`}
            onClick={() => onApply(preset.min, preset.max)}
          >
            {preset.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export default function FilterSidebar({
  categories,
  campuses,
  params,
  onToggle,
  onPrice,
  onClear,
  hasFilters,
  open,
  onClose,
}) {
  const min = params.get("min_price") ?? "";
  const max = params.get("max_price") ?? "";

  return (
    <aside className={`filters${open ? " filters--open" : ""}`} aria-label="Filters">
      <div className="filters__head">
        <h2>Filters</h2>
        <div className="filters__head-actions">
          {hasFilters && (
            <button type="button" className="link-btn" onClick={onClear}>
              Clear filters
            </button>
          )}
          <button
            type="button"
            className="icon-btn filters__close"
            onClick={onClose}
            aria-label="Close filters"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <CheckGroup
        title="Category"
        options={categories.map((category) => ({ value: category.slug, label: category.name }))}
        selected={params.getAll("category")}
        onToggle={(value) => onToggle("category", value)}
      />
      <CheckGroup
        title="Campus"
        options={campuses.map((campus) => ({ value: String(campus.id), label: campus.name }))}
        selected={params.getAll("campus")}
        onToggle={(value) => onToggle("campus", value)}
      />
      <CheckGroup
        title="Condition"
        options={CONDITIONS}
        selected={params.getAll("condition")}
        onToggle={(value) => onToggle("condition", value)}
      />
      <PriceFilter key={`${min}-${max}`} min={min} max={max} onApply={onPrice} />
    </aside>
  );
}