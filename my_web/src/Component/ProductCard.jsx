import { useState } from "react";
import { Link } from "react-router-dom";
import { Eye, Heart, ShoppingBag, Star } from "lucide-react";
import { useStore } from "../context/contexts";
import { formatINR } from "../services/api";
import JewelImage from "./JewelImage";

function ProductCard({ product }) {
  const { addToCart, toggleWishlist, isInWishlist, setQuickViewProduct, notify } = useStore();
  const [adding, setAdding] = useState(false);
  const wished = isInWishlist(product.id);

  const handleAdd = async () => {
    setAdding(true);
    try {
      await addToCart(product, 1, product.sizes?.[0] || "Standard");
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setAdding(false);
    }
  };

  const handleWishlist = async () => {
    try {
      await toggleWishlist(product);
    } catch (err) {
      notify(err.message, "error");
    }
  };

  return (
    <article className="luxe-card h-100 d-flex flex-column">
      <div className="luxe-product-media">
        {product.discount_percent > 0 && (
          <span className="luxe-discount-badge">{product.discount_percent}% OFF</span>
        )}
        <div className="luxe-product-actions">
          <button
            type="button"
            className="luxe-icon-btn"
            aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
            onClick={handleWishlist}
            style={wished ? { borderColor: "#c59b43", color: "#b02a37" } : undefined}
          >
            <Heart size={16} fill={wished ? "#b02a37" : "none"} />
          </button>
          <button
            type="button"
            className="luxe-icon-btn"
            aria-label="Quick view"
            onClick={() => setQuickViewProduct(product)}
          >
            <Eye size={16} />
          </button>
        </div>

        <Link to={`/product/${product.slug}`} className="d-block h-100">
          <JewelImage src={product.image_url} alt={product.name} />
        </Link>
      </div>

      <div className="p-3 p-md-4 d-flex flex-column flex-grow-1">
        <div className="d-flex align-items-center justify-content-between gap-2 mb-1">
          <span className="text-uppercase small text-muted" style={{ fontSize: "0.72rem", letterSpacing: "0.08em" }}>
            {product.category_name || "Fine Jewellery"}
          </span>
          <span className="d-inline-flex align-items-center gap-1 small fw-semibold">
            <Star size={13} fill="#c59b43" color="#c59b43" />
            {Number(product.rating || 4.8).toFixed(1)}
          </span>
        </div>

        <Link to={`/product/${product.slug}`}>
          <h3 className="h5 mb-2 text-dark">{product.name}</h3>
        </Link>

        <p className="small text-secondary mb-3 flex-grow-1" style={{ lineHeight: 1.5 }}>
          {product.description.length > 88
            ? `${product.description.slice(0, 88)}...`
            : product.description}
        </p>

        <div className="d-flex align-items-baseline gap-2 mb-3">
          <span className="fw-bold fs-5" style={{ color: "var(--gold-dark)" }}>
            {formatINR(product.price)}
          </span>
          {product.original_price && product.original_price > product.price && (
            <span className="small text-muted text-decoration-line-through">
              {formatINR(product.original_price)}
            </span>
          )}
        </div>

        <div className="d-flex gap-2">
          <button
            type="button"
            disabled={adding || product.stock <= 0}
            onClick={handleAdd}
            className="btn-luxe-dark flex-grow-1 py-2 px-3"
            style={{ fontSize: "0.84rem" }}
          >
            <ShoppingBag size={15} />
            {product.stock <= 0 ? "Out of Stock" : adding ? "Adding..." : "Add to Cart"}
          </button>
          <Link
            to={`/product/${product.slug}`}
            className="btn-luxe-outline py-2 px-3"
            style={{ fontSize: "0.82rem" }}
          >
            Details
          </Link>
        </div>
      </div>
    </article>
  );
}

export default ProductCard;
