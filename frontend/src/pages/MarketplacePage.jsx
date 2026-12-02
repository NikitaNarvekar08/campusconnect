import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";

import FeaturedCard from "../components/FeaturedCard";
import FilterSidebar from "../components/FilterSidebar";
import HeroBanner from "../components/HeroBanner";
import Pagination from "../components/Pagination";
import ProductCard from "../components/ProductCard";
import { useAuth } from "../hooks/useAuth";
import { useListings } from "../hooks/useListings";
import { useLookups } from "../hooks/useLookups";
import api from "../services/api";

const PAGE_SIZE = 12;
const FILTER_KEYS = ["search", "category", "campus", "condition", "min_price", "max_price"];

function setOrDelete(params, key, value) {
  if (value) params.set(key, value);
  else params.delete(key);
}

export default function MarketplacePage() {
  // The URL is the single source of truth for search, filters, sorting and the page number.
  const [searchParams, setSearchParams] = useSearchParams();
  const queryString = searchParams.toString();

  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { categories, campuses } = useLookups();
  const { data, loading, error, setData, reload } = useListings(queryString);
  const [featured, setFeatured] = useState(null);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // The featured listing: the newest one that has a photo.
  useEffect(() => {
    api
      .get("/listings/", { params: { ordering: "-created_at" } })
      .then(({ data: firstPage }) => {
        const results = firstPage.results;
        setFeatured(results.find((item) => item.image) ?? results[0] ?? null);
      })
      .catch(() => setFeatured(null));
  }, []);

  const search = searchParams.get("search");
  const hasFilters = FILTER_KEYS.some((key) => searchParams.has(key));
  const page = Number(searchParams.get("page")) || 1;
  const totalPages = data ? Math.ceil(data.count / PAGE_SIZE) : 1;

  // Any change to the filters goes back to page 1.
  function change(mutator) {
    const next = new URLSearchParams(searchParams);
    mutator(next);
    next.delete("page");
    setSearchParams(next);
  }

  function toggleValue(key, value) {
    change((next) => {
      const values = next.getAll(key);
      next.delete(key);
      const updated = values.includes(value)
        ? values.filter((item) => item !== value)
        : [...values, value];
      updated.forEach((item) => next.append(key, item));
    });
  }

  function setPrice(min, max) {
    change((next) => {
      setOrDelete(next, "min_price", min);
      setOrDelete(next, "max_price", max);
    });
  }

  function goToPage(number) {
    const next = new URLSearchParams(searchParams);
    if (number <= 1) next.delete("page");
    else next.set("page", String(number));
    setSearchParams(next);
    document.getElementById("listings")?.scrollIntoView({ behavior: "smooth" });
  }

  function retry() {
    if (searchParams.has("page")) {
      const next = new URLSearchParams(searchParams);
      next.delete("page");
      setSearchParams(next);
    } else {
      reload();
    }
  }

  // Optimistic wishlist: update the heart now, undo it if the server refuses.
  function patchWishlist(listingId, value) {
    setData(
      (previous) =>
        previous && {
          ...previous,
          results: previous.results.map((item) =>
            item.id === listingId ? { ...item, is_wishlisted: value } : item
          ),
        }
    );
  }

  function toggleWishlist(listing) {
    if (!user) {
      navigate("/login", { state: { from: location } });
      return;
    }
    const next = !listing.is_wishlisted;
    patchWishlist(listing.id, next);
    const request = next
      ? api.post("/wishlist/", { listing: listing.id })
      : api.delete(`/wishlist/${listing.id}/`);
    request.catch(() => patchWishlist(listing.id, !next));
  }

  const results = data?.results ?? [];
  let content;
  if (error) {
    content = (
      <div className="state card">
        <h3>{error}</h3>
        <button type="button" className="btn btn--primary" onClick={retry}>
          Try again
        </button>
      </div>
    );
  } else if (!data) {
    content = (
      <div className="product-grid" aria-busy="true">
        {Array.from({ length: 8 }, (_, index) => (
          <div key={index} className="product--skeleton" />
        ))}
      </div>
    );
  } else if (results.length === 0) {
    content = (
      <div className="state card">
        <Search size={36} className="muted" />
        <h3>No items match your search</h3>
        <p className="muted">Try different words, or remove some filters.</p>
        <div className="row">
          {hasFilters && (
            <button type="button" className="btn btn--primary" onClick={() => setSearchParams({})}>
              Clear filters
            </button>
          )}
          <Link to="/sell" className="btn btn--outline">
            Sell yours
          </Link>
        </div>
      </div>
    );
  } else {
    content = (
      <div className={`product-grid${loading ? " is-loading" : ""}`}>
        {results.map((listing) => (
          <ProductCard key={listing.id} listing={listing} onToggleWishlist={toggleWishlist} />
        ))}
      </div>
    );
  }

  return (
    <div className="market">
      <section className={`hero-row${featured ? "" : " hero-row--single"}`}>
        <HeroBanner />
        {featured && <FeaturedCard listing={featured} />}
      </section>

      <div className="market__body" id="listings">
        <FilterSidebar
          categories={categories}
          campuses={campuses}
          params={searchParams}
          onToggle={toggleValue}
          onPrice={setPrice}
          onClear={() => setSearchParams({})}
          hasFilters={hasFilters}
          open={filtersOpen}
          onClose={() => setFiltersOpen(false)}
        />

        <section className="market__main">
          <div className="results-bar">
            <div>
              <h2>All items</h2>
              <p className="muted">
                {data ? `${data.count} item${data.count === 1 ? "" : "s"}` : "Loading..."}
              </p>
            </div>
            <div className="results-bar__controls">
              <button
                type="button"
                className="btn btn--outline btn--sm filters-toggle"
                onClick={() => setFiltersOpen(!filtersOpen)}
              >
                <SlidersHorizontal size={16} /> Filters
              </button>
              <select
                className="sort"
                value={searchParams.get("ordering") ?? ""}
                onChange={(event) => change((next) => setOrDelete(next, "ordering", event.target.value))}
                aria-label="Sort by"
              >
                <option value="">Newest first</option>
                <option value="price">Price: low to high</option>
                <option value="-price">Price: high to low</option>
              </select>
            </div>
          </div>

          {search && (
            <div className="active-filters">
              <button
                type="button"
                className="chip chip--active"
                onClick={() => change((next) => next.delete("search"))}
              >
                Search: {search} <X size={14} />
              </button>
            </div>
          )}

          {content}

          <Pagination page={page} totalPages={totalPages} onChange={goToPage} />
        </section>
      </div>
    </div>
  );
}