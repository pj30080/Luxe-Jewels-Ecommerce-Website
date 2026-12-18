import { useState } from "react";
import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Star, X } from "lucide-react";
import { useStore } from "../context/contexts";
import { formatINR } from "../services/api";
import JewelImage from "./JewelImage";

function QuickViewModal() {
  const {
    quickViewProduct,
    setQuickViewProduct,
    addToCart,
    toggleWishlist,
    isInWishlist,
    notify,
  } = useStore();
  const [selectedSize, setSelectedSize] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!quickViewProduct) return null;

  const effectiveSize =
    selectedSize && quickViewProduct.sizes?.includes(selectedSize)
      ? selectedSize
      : quickViewProduct.sizes?.[0] || "Standard";

  const wished = isInWishlist(quickViewProduct.id);

  const handleAdd = async () => {
    setSubmitting(true);
    try {
      await addToCart(quickViewProduct, 1, effectiveSize);
      setQuickViewProduct(null);
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3"
      style={{ background: "rgba(18, 17, 16, 0.68)", zIndex: 1090 }}
      onClick={() => setQuickViewProduct(null)}
    >
      <div
        className="bg-white rounded-4 shadow-lg overflow-hidden position-relative"
        style={{ maxWidth: "820px", width: "100%" }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className="luxe-icon-btn position-absolute top-0 end-0 m-3"
          aria-label="Close quick view"
          onClick={() => setQuickViewProduct(null)}
        >
          <X size={18} />
        </button>

        <div className="row g-0">
          <div className="col-md-6 bg-light">
            <JewelImage
              src={quickViewProduct.image_url}
              alt={quickViewProduct.name}
              lazy={false}
              style={{ width: "100%", height: "100%", minHeight: "320px" }}
            />
          </div>
          <div className="col-md-6 p-4 p-md-5 d-flex flex-column justify-content-between">
            <div>
              <div className="small text-uppercase text-muted mb-1">
                {quickViewProduct.category_name || "Fine Jewellery"}
              </div>
              <h3 className="h2 mb-2">{quickViewProduct.name}</h3>
              <div className="d-flex align-items-center gap-2 mb-3">
                <Star size={15} fill="#c59b43" color="#c59b43" />
                <span className="small fw-semibold">
                  {Number(quickViewProduct.rating || 4.8).toFixed(1)}
                </span>
                <span className="small text-muted">· {quickViewProduct.purity}</span>
              </div>

              <div className="d-flex align-items-baseline gap-2 mb-3">
                <span className="fs-4 fw-bold" style={{ color: "var(--gold-dark)" }}>
                  {formatINR(quickViewProduct.price)}
                </span>
                {quickViewProduct.original_price &&
                  quickViewProduct.original_price > quickViewProduct.price && (
                    <span className="text-muted text-decoration-line-through">
                      {formatINR(quickViewProduct.original_price)}
                    </span>
                  )}
              </div>

              <p className="small text-secondary mb-3">{quickViewProduct.description}</p>

              {quickViewProduct.sizes?.length > 0 && (
                <div className="mb-3">
                  <div className="small fw-semibold mb-2">Select Size</div>
                  <div className="d-flex flex-wrap gap-2">
                    {quickViewProduct.sizes.map((size) => (
                      <button
                        key={size}
                        type="button"
                        onClick={() => setSelectedSize(size)}
                        className={`btn btn-sm rounded-pill px-3 ${
                          effectiveSize === size ? "btn-dark" : "btn-outline-secondary"
                        }`}
                      >
                        {size}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="d-flex flex-column gap-2 pt-3">
              <div className="d-flex gap-2">
                <button
                  type="button"
                  disabled={submitting || quickViewProduct.stock <= 0}
                  onClick={handleAdd}
                  className="btn-luxe-dark flex-grow-1"
                >
                  <ShoppingBag size={16} />
                  {quickViewProduct.stock <= 0 ? "Out of Stock" : "Add to Cart"}
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(quickViewProduct)}
                  className="btn-luxe-outline"
                  aria-label="Toggle wishlist"
                >
                  <Heart size={16} fill={wished ? "#b02a37" : "none"} />
                </button>
              </div>
              <Link
                to={`/product/${quickViewProduct.slug}`}
                onClick={() => setQuickViewProduct(null)}
                className="text-center small fw-semibold text-decoration-underline mt-1"
              >
                View Full Product Details &amp; Reviews
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default QuickViewModal;
