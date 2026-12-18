import { useEffect, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal, X } from "lucide-react";
import ProductCard from "../Component/ProductCard";
import { useStore } from "../context/contexts";
import { apiFetch } from "../services/api";

function ShopPage() {
  const { categories, backendRevision, checkBackendHealth } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const searchInputRef = useRef(null);
  const urlSearch = searchParams.get("search") || "";
  const activeCategory = searchParams.get("category") || "all";
  const activeSort = searchParams.get("sort") || "featured";
  const activeMaxPrice = searchParams.get("maxPrice") || "";

  useEffect(() => {
    let mounted = true;

    async function fetchCatalog() {
      setLoading(true);
      setError("");
      try {
        const params = new URLSearchParams();
        if (activeCategory && activeCategory !== "all") params.set("category", activeCategory);
        if (searchParams.get("search")) params.set("search", searchParams.get("search"));
        if (activeSort) params.set("sort", activeSort);
        if (activeMaxPrice) params.set("maxPrice", activeMaxPrice);

        const data = await apiFetch(`/api/products?${params.toString()}`);
        if (mounted) setProducts(data.products || []);
      } catch (err) {
        if (mounted) setError(err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchCatalog();
    return () => {
      mounted = false;
    };
  }, [activeCategory, activeSort, activeMaxPrice, searchParams, backendRevision]);

  const updateFilter = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === "all") {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateFilter("search", (searchInputRef.current?.value || "").trim());
  };

  const resetAllFilters = () => {
    if (searchInputRef.current) searchInputRef.current.value = "";
    setSearchParams({});
  };

  return (
    <div className="container py-5">
      <div className="text-center mb-5">
        <div className="section-eyebrow mb-1">Fine Jewellery Catalogue</div>
        <h1 className="section-title mb-2">Our Signature Collection</h1>
        <p className="text-secondary mx-auto" style={{ maxWidth: "600px" }}>
          Explore hallmarked gold, solitaire diamonds, freshwater pearls, and heirloom bridal pieces.
        </p>
      </div>

      {/* Filters Bar */}
      <div className="luxe-panel mb-4 p-3 p-md-4">
        <div className="row g-3 align-items-center">
          <div className="col-lg-4">
            <form onSubmit={handleSearchSubmit} className="input-group">
              <input
                key={urlSearch}
                ref={searchInputRef}
                type="text"
                className="form-control"
                placeholder="Search ring, necklace, diamond, 22K..."
                defaultValue={urlSearch}
              />
              <button type="submit" className="btn btn-dark px-3" aria-label="Search">
                <Search size={16} />
              </button>
            </form>
          </div>

          <div className="col-sm-4 col-lg-3">
            <select
              className="luxe-select"
              value={activeCategory}
              onChange={(e) => updateFilter("category", e.target.value)}
              aria-label="Filter by category"
            >
              <option value="all">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="col-sm-4 col-lg-2">
            <select
              className="luxe-select"
              value={activeMaxPrice}
              onChange={(e) => updateFilter("maxPrice", e.target.value)}
              aria-label="Filter by maximum price"
            >
              <option value="">Any Budget</option>
              <option value="20000">Under ₹20,000</option>
              <option value="50000">Under ₹50,000</option>
              <option value="100000">Under ₹1,00,000</option>
            </select>
          </div>

          <div className="col-sm-4 col-lg-3 d-flex gap-2 align-items-center">
            <SlidersHorizontal size={16} className="text-muted flex-shrink-0" />
            <select
              className="luxe-select"
              value={activeSort}
              onChange={(e) => updateFilter("sort", e.target.value)}
              aria-label="Sort products"
            >
              <option value="featured">Featured First</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Highest Rated</option>
              <option value="newest">Newest Arrivals</option>
            </select>
          </div>
        </div>

        {(activeCategory !== "all" || activeMaxPrice || searchParams.get("search")) && (
          <div className="mt-3 pt-3 border-top d-flex flex-wrap align-items-center justify-content-between gap-2">
            <span className="small text-secondary">
              Showing {products.length} {products.length === 1 ? "piece" : "pieces"}
            </span>
            <button
              type="button"
              onClick={resetAllFilters}
              className="btn btn-sm btn-outline-secondary rounded-pill d-inline-flex align-items-center gap-1"
            >
              <X size={14} /> Clear Filters
            </button>
          </div>
        )}
      </div>

      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-warning" role="status" />
          <p className="mt-3 text-secondary">Curating jewellery pieces...</p>
        </div>
      ) : error ? (
        <div className="luxe-panel text-center py-5">
          <h3 className="mb-2">Unable to Load Jewellery Catalogue</h3>
          <p className="text-secondary mb-4">{error}</p>
          <button
            type="button"
            onClick={checkBackendHealth}
            className="btn-luxe-dark"
          >
            Retry Connection
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="luxe-panel text-center py-5">
          <h3 className="mb-2">No Jewellery Matches Your Filters</h3>
          <p className="text-secondary mb-4">
            Try clearing your search or broadening the budget filter.
          </p>
          <button type="button" onClick={resetAllFilters} className="btn-luxe-dark">
            Show All Jewellery
          </button>
        </div>
      ) : (
        <div className="row g-4">
          {products.map((product) => (
            <div className="col-sm-6 col-lg-4 col-xl-3" key={product.id}>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ShopPage;
