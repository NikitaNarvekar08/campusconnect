import { Link, useSearchParams } from "react-router-dom";
import { Plus } from "lucide-react";

import MyListingRow from "../components/MyListingRow";
import Pagination from "../components/Pagination";
import PageSpinner from "../components/PageSpinner";
import { useListings } from "../hooks/useListings";

const PAGE_SIZE = 12;
const TABS = [
  { value: "", label: "All" },
  { value: "available", label: "Active" },
  { value: "sold", label: "Sold" },
  { value: "unavailable", label: "Unavailable" },
];

export default function MyListingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryString = searchParams.toString();
  const status = searchParams.get("status") ?? "";
  const page = Number(searchParams.get("page")) || 1;

  const { data, loading, error, reload } = useListings(queryString, "/listings/mine/");

  function selectTab(value) {
    const next = new URLSearchParams();
    if (value) next.set("status", value);
    setSearchParams(next);
  }

  function goToPage(number) {
    const next = new URLSearchParams(searchParams);
    if (number <= 1) next.delete("page");
    else next.set("page", String(number));
    setSearchParams(next);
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

  const results = data?.results ?? [];
  const totalPages = data ? Math.ceil(data.count / PAGE_SIZE) : 1;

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
    content = <PageSpinner />;
  } else if (results.length === 0) {
    content = (
      <div className="state card">
        <h3>{status ? "Nothing here" : "You have not listed anything yet"}</h3>
        <p className="muted">
          {status ? "No listings with this status." : "List a textbook, calculator or lab coat in a minute."}
        </p>
        <Link to="/sell" className="btn btn--primary">
          Sell an item
        </Link>
      </div>
    );
  } else {
    content = (
      <div className={`my-list${loading ? " is-loading" : ""}`}>
        {results.map((listing) => (
          <MyListingRow key={listing.id} listing={listing} onChanged={reload} />
        ))}
      </div>
    );
  }

  return (
    <div className="stack">
      <div className="page-header">
        <div>
          <h1 className="page-title">My listings</h1>
          <p className="muted">
            {data ? `${data.count} listing${data.count === 1 ? "" : "s"}` : "Loading..."}
          </p>
        </div>
        <Link to="/sell" className="btn btn--accent">
          <Plus size={18} /> Sell an item
        </Link>
      </div>

      <div className="tabs" role="tablist">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={status === tab.value}
            className={`tab${status === tab.value ? " tab--active" : ""}`}
            onClick={() => selectTab(tab.value)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {content}

      <Pagination page={page} totalPages={totalPages} onChange={goToPage} />
    </div>
  );
}