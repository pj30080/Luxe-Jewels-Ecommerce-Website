import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Heart,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import ProductCard from "../Component/ProductCard";
import JewelImage from "../Component/JewelImage";
import { useAuth, useStore } from "../context/contexts";
import { apiFetch, formatINR } from "../services/api";

function ProductDetailPage() {
  const { idOrSlug } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { addToCart, toggleWishlist, isInWishlist, notify } = useStore();

  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [activeImage, setActiveImage] = useState("");
  const [selectedSize, setSelectedSize] = useState("Standard");
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function loadProduct() {
      setLoading(true);
      setError("");
      try {
        const data = await apiFetch(`/api/products/${idOrSlug}`);
        if (!mounted) return;
        setProduct(data.product);
        setReviews(data.reviews || []);
        setRelated(data.related || []);
        setActiveImage(data.product.gallery_images?.[0] || data.product.image_url);
        setSelectedSize(data.product.sizes?.[0] || "Standard");
        setQuantity(1);
      } catch (err) {
        if (mounted) setError(err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadProduct();
    return () => {
      mounted = false;
    };
  }, [idOrSlug]);

  if (loading) {
    return (
      <div className="container py-5 text-center">
        <div className="spinner-border text-warning" role="status" />
        <p className="mt-3 text-secondary">Loading piece specifications...</p>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container py-5">
        <div className="luxe-panel text-center">
          <h2 className="mb-2">Piece Not Found</h2>
          <p className="text-secondary mb-4">{error || "Unable to load this item."}</p>
          <Link to="/shop" className="btn-luxe-dark">
            Return to Shop
          </Link>
        </div>
      </div>
    );
  }

  const wished = isInWishlist(product.id);
  const gallery = product.gallery_images?.length ? product.gallery_images : [product.image_url];

  const handleAddToCart = async (goCheckout = false) => {
    try {
      await addToCart(product, quantity, selectedSize);
      if (goCheckout) {
        navigate("/checkout");
      }
    } catch (err) {
      notify(err.message, "error");
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      navigate("/login", { state: { from: `/product/${product.slug}` } });
      return;
    }
    setSubmittingReview(true);
    try {
      const data = await apiFetch(`/api/products/${product.id}/reviews`, {
        method: "POST",
        body: JSON.stringify({ rating: reviewRating, comment: reviewComment }),
      });
      setReviews((prev) => [data.review, ...prev]);
      setProduct((prev) => ({
        ...prev,
        rating: data.rating,
        review_count: data.review_count,
      }));
      setReviewComment("");
      notify(data.message);
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="container py-5">
      <Link to="/shop" className="btn-luxe-outline py-2 px-3 mb-4">
        <ArrowLeft size={15} /> Back to Collection
      </Link>

      <div className="row g-5 align-items-start">
        {/* Image Gallery */}
        <div className="col-lg-6">
          <div className="luxe-card mb-3">
            <JewelImage
              src={activeImage || product.image_url}
              alt={product.name}
              lazy={false}
              style={{ width: "100%", height: "460px" }}
            />
          </div>
          {gallery.length > 1 && (
            <div className="d-flex gap-2 flex-wrap">
              {gallery.map((imgUrl, idx) => (
                <button
                  key={`${imgUrl}-${idx}`}
                  type="button"
                  onClick={() => setActiveImage(imgUrl)}
                  className="p-0 border rounded-3 overflow-hidden"
                  style={{
                    width: "82px",
                    height: "82px",
                    borderColor: activeImage === imgUrl ? "var(--gold)" : "var(--border-subtle)",
                    borderWidth: activeImage === imgUrl ? "2px" : "1px",
                  }}
                >
                  <JewelImage
                    src={imgUrl}
                    alt={`${product.name} view ${idx + 1}`}
                    style={{ width: "100%", height: "100%" }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Specifications & Purchase Controls */}
        <div className="col-lg-6">
          <div className="luxe-panel p-4 p-md-5">
            <div className="section-eyebrow mb-2">
              {product.category_name || "Fine Jewellery"}
            </div>
            <h1 className="display-6 mb-2">{product.name}</h1>

            <div className="d-flex flex-wrap align-items-center gap-3 mb-3">
              <span className="d-inline-flex align-items-center gap-1 fw-semibold">
                <Star size={16} fill="#c59b43" color="#c59b43" />
                {Number(product.rating || 4.8).toFixed(1)} ({reviews.length} reviews)
              </span>
              <span
                className={`badge rounded-pill ${
                  product.stock > 0 ? "bg-success-subtle text-success" : "bg-danger-subtle text-danger"
                }`}
              >
                {product.stock > 0 ? `In Stock (${product.stock} available)` : "Out of Stock"}
              </span>
            </div>

            <div className="d-flex align-items-baseline gap-3 mb-4">
              <span className="fs-2 fw-bold" style={{ color: "var(--gold-dark)" }}>
                {formatINR(product.price)}
              </span>
              {product.original_price && product.original_price > product.price && (
                <>
                  <span className="fs-5 text-muted text-decoration-line-through">
                    {formatINR(product.original_price)}
                  </span>
                  <span className="badge bg-dark text-warning rounded-pill">
                    Save {product.discount_percent}%
                  </span>
                </>
              )}
            </div>

            <p className="text-secondary mb-4">{product.description}</p>

            <div className="row g-3 mb-4 p-3 rounded-3" style={{ background: "var(--bg-ivory)" }}>
              <div className="col-sm-6">
                <div className="small text-muted">Material</div>
                <div className="fw-semibold small">{product.material || "Fine Gold"}</div>
              </div>
              <div className="col-sm-6">
                <div className="small text-muted">Certification &amp; Purity</div>
                <div className="fw-semibold small">{product.purity || "BIS Hallmarked"}</div>
              </div>
            </div>

            {/* Size Selector */}
            {product.sizes?.length > 0 && (
              <div className="mb-4">
                <div className="small fw-semibold mb-2">Select Size / Length</div>
                <div className="d-flex flex-wrap gap-2">
                  {product.sizes.map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      className={`btn btn-sm rounded-pill px-3 py-2 ${
                        selectedSize === size ? "btn-dark" : "btn-outline-secondary"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="d-flex align-items-center gap-3 mb-4">
              <span className="small fw-semibold">Quantity:</span>
              <div className="btn-group border rounded-pill overflow-hidden">
                <button
                  type="button"
                  className="btn btn-sm btn-light px-3"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                >
                  −
                </button>
                <span className="px-3 py-1 fw-semibold small d-inline-flex align-items-center">
                  {quantity}
                </span>
                <button
                  type="button"
                  className="btn btn-sm btn-light px-3"
                  onClick={() => setQuantity((q) => Math.min(product.stock || 1, q + 1))}
                >
                  +
                </button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="d-flex flex-wrap gap-2 mb-4">
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => handleAddToCart(false)}
                className="btn-luxe-dark flex-grow-1"
              >
                <ShoppingBag size={17} /> Add to Cart
              </button>
              <button
                type="button"
                disabled={product.stock <= 0}
                onClick={() => handleAddToCart(true)}
                className="btn-luxe-gold flex-grow-1"
              >
                Buy Now
              </button>
              <button
                type="button"
                onClick={() => toggleWishlist(product)}
                className="btn-luxe-outline px-3"
                aria-label="Toggle wishlist"
              >
                <Heart size={18} fill={wished ? "#b02a37" : "none"} />
              </button>
            </div>

            <div className="border-top pt-3 d-flex flex-column gap-2 small text-secondary">
              <span className="d-inline-flex align-items-center gap-2">
                <Truck size={16} style={{ color: "var(--gold-dark)" }} /> Complimentary insured
                shipping on orders above ₹10,000
              </span>
              <span className="d-inline-flex align-items-center gap-2">
                <ShieldCheck size={16} style={{ color: "var(--gold-dark)" }} /> Ships with official
                hallmark &amp; authenticity certificate
              </span>
              <span className="d-inline-flex align-items-center gap-2">
                <CheckCircle2 size={16} style={{ color: "var(--gold-dark)" }} /> 15-day insured
                return &amp; lifetime exchange
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      <section className="mt-5 pt-4 border-top">
        <div className="row g-4">
          <div className="col-lg-7">
            <h2 className="mb-4">Client Reviews ({reviews.length})</h2>
            {reviews.length === 0 ? (
              <div className="luxe-panel text-secondary">
                No reviews yet. Be the first to review this piece!
              </div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {reviews.map((rev) => (
                  <div className="luxe-panel p-4" key={rev.id}>
                    <div className="d-flex justify-content-between align-items-center mb-2">
                      <strong>{rev.author_name}</strong>
                      <div className="d-flex gap-1">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <Star
                            key={n}
                            size={14}
                            fill={n <= rev.rating ? "#c59b43" : "none"}
                            color="#c59b43"
                          />
                        ))}
                      </div>
                    </div>
                    <p className="text-secondary small mb-0">{rev.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="col-lg-5">
            <div className="luxe-panel p-4">
              <h3 className="h4 mb-3">Share Your Experience</h3>
              <form onSubmit={handleReviewSubmit} className="d-flex flex-column gap-3">
                <div>
                  <label className="small fw-semibold mb-1 d-block">Rating</label>
                  <select
                    className="luxe-select"
                    value={reviewRating}
                    onChange={(e) => setReviewRating(Number(e.target.value))}
                  >
                    <option value={5}>5 Stars — Exceptional</option>
                    <option value={4}>4 Stars — Very Good</option>
                    <option value={3}>3 Stars — Good</option>
                    <option value={2}>2 Stars — Fair</option>
                    <option value={1}>1 Star — Needs Improvement</option>
                  </select>
                </div>
                <div>
                  <label className="small fw-semibold mb-1 d-block">Your Review</label>
                  <textarea
                    rows={3}
                    className="luxe-input"
                    placeholder="Share your thoughts on craftsmanship, fit, and finish..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    required
                  />
                </div>
                <button type="submit" disabled={submittingReview} className="btn-luxe-dark">
                  {isAuthenticated
                    ? submittingReview
                      ? "Submitting..."
                      : "Submit Review"
                    : "Sign In to Review"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-5 pt-4 border-top">
          <h2 className="mb-4">You May Also Adore</h2>
          <div className="row g-4">
            {related.map((item) => (
              <div className="col-sm-6 col-lg-3" key={item.id}>
                <ProductCard product={item} />
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default ProductDetailPage;
