import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Sparkles } from "lucide-react";
import ProductCard from "../Component/ProductCard";
import { useStore } from "../context/contexts";
import { apiFetch } from "../services/api";

function OffersPage() {
  const { backendRevision } = useStore();
  const [offerProducts, setOfferProducts] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    async function loadOffers() {
      setLoading(true);
      setError("");
      try {
        const [offersRes, featuredRes] = await Promise.all([
          apiFetch("/api/products?offers=true"),
          apiFetch("/api/products?featured=true"),
        ]);
        if (mounted) {
          setOfferProducts(offersRes.products || []);
          setFeaturedProducts(featuredRes.products || []);
        }
      } catch (err) {
        if (mounted) setError(err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadOffers();
    return () => {
      mounted = false;
    };
  }, [backendRevision]);

  return (
    <div className="container py-5">
      <div
        className="rounded-4 p-4 p-md-5 mb-5 text-white"
        style={{ background: "linear-gradient(125deg, #121110, #2c2419)" }}
      >
        <div className="luxe-hero-kicker mb-2">
          <Sparkles size={14} className="me-1" /> ATELIER PRIVILEGES &amp; PRICING
        </div>
        <h1 className="display-5 text-white mb-3">Special Offers &amp; Curated Value</h1>
        <p className="text-light opacity-75 mb-0" style={{ maxWidth: "660px" }}>
          Transparent pricing in INR with zero hidden making surprises, seasonal savings on
          certified diamonds, and complimentary insured shipping on orders over ₹10,000.
        </p>
      </div>

      <section className="mb-5">
        <div className="d-flex justify-content-between align-items-end mb-4">
          <div>
            <div className="section-eyebrow mb-1">Limited Privilege</div>
            <h2 className="section-title mb-0">Discounted Fine Jewellery</h2>
          </div>
          <Link to="/shop" className="btn-luxe-outline">
            Full Catalogue
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-4 text-secondary">Loading atelier offers...</div>
        ) : error ? (
          <div className="alert alert-danger rounded-4">{error}</div>
        ) : (
          <div className="row g-4">
            {offerProducts.map((product) => (
              <div className="col-sm-6 col-lg-3" key={product.id}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <div className="mb-4">
          <div className="section-eyebrow mb-1">Signature Houses</div>
          <h2 className="section-title mb-0">Featured Luxury Collections</h2>
        </div>
        <div className="row g-4">
          {featuredProducts.slice(0, 4).map((product) => (
            <div className="col-sm-6 col-lg-3" key={product.id}>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default OffersPage;
