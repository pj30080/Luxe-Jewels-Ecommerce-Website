import { Link } from "react-router-dom";
import { Heart, ShoppingBag, Trash2 } from "lucide-react";
import JewelImage from "../Component/JewelImage";
import { useStore } from "../context/contexts";
import { formatINR } from "../services/api";

function WishlistPage() {
  const { wishlistItems, toggleWishlist, addToCart, notify } = useStore();

  const handleMoveToBag = async (product) => {
    try {
      await addToCart(product, 1, product.sizes?.[0] || "Standard");
    } catch (err) {
      notify(err.message, "error");
    }
  };

  if (wishlistItems.length === 0) {
    return (
      <div className="container py-5">
        <div className="luxe-panel text-center py-5 mx-auto" style={{ maxWidth: "560px" }}>
          <Heart size={42} style={{ color: "var(--gold-dark)" }} className="mb-3" />
          <h1 className="h2 mb-2">Your Wishlist is Empty</h1>
          <p className="text-secondary mb-4">
            Tap the heart icon on any piece you admire to curate your personal LUXE JEWELS
            collection.
          </p>
          <Link to="/shop" className="btn-luxe-dark">
            Discover Jewellery
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="mb-4">
        <div className="section-eyebrow mb-1">Curated Favourites</div>
        <h1 className="section-title mb-0">Saved Wishlist ({wishlistItems.length})</h1>
      </div>

      <div className="row g-4">
        {wishlistItems.map((product) => (
          <div className="col-sm-6 col-lg-3" key={product.id}>
            <div className="luxe-card h-100 d-flex flex-column">
              <Link to={`/product/${product.slug}`} className="luxe-product-media d-block">
                <JewelImage src={product.image_url} alt={product.name} />
              </Link>
              <div className="p-3 d-flex flex-column flex-grow-1">
                <Link to={`/product/${product.slug}`}>
                  <h3 className="h5 mb-1">{product.name}</h3>
                </Link>
                <div className="fw-bold mb-3" style={{ color: "var(--gold-dark)" }}>
                  {formatINR(product.price)}
                </div>
                <div className="mt-auto d-flex gap-2">
                  <button
                    type="button"
                    onClick={() => handleMoveToBag(product)}
                    className="btn-luxe-dark flex-grow-1 py-2 px-3"
                    style={{ fontSize: "0.82rem" }}
                  >
                    <ShoppingBag size={14} /> Add to Bag
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product)}
                    className="btn-luxe-outline py-2 px-3"
                    aria-label="Remove from wishlist"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default WishlistPage;
