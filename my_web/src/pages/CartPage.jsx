import { Link } from "react-router-dom";
import { ArrowRight, ShoppingBag, Trash2 } from "lucide-react";
import JewelImage from "../Component/JewelImage";
import { useStore } from "../context/contexts";
import { formatINR } from "../services/api";

function CartPage() {
  const {
    cartItems,
    cartSubtotal,
    cartSavings,
    shippingFee,
    cartTotal,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    notify,
  } = useStore();

  const handleQty = async (id, nextQty) => {
    try {
      await updateCartQuantity(id, nextQty);
    } catch (err) {
      notify(err.message, "error");
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="container py-5">
        <div className="luxe-panel text-center py-5 mx-auto" style={{ maxWidth: "560px" }}>
          <ShoppingBag size={42} style={{ color: "var(--gold-dark)" }} className="mb-3" />
          <h1 className="h2 mb-2">Your Shopping Bag is Empty</h1>
          <p className="text-secondary mb-4">
            Explore our certified diamond rings, 22K gold necklaces, and freshwater pearls to add
            your first treasure.
          </p>
          <Link to="/shop" className="btn-luxe-dark">
            Explore Fine Jewellery
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <div className="section-eyebrow mb-1">Your Selection</div>
          <h1 className="section-title mb-0">Shopping Bag</h1>
        </div>
        <button
          type="button"
          onClick={clearCart}
          className="btn btn-sm btn-outline-secondary rounded-pill px-3"
        >
          Clear Bag
        </button>
      </div>

      <div className="row g-4 align-items-start">
        <div className="col-lg-8">
          <div className="d-flex flex-column gap-3">
            {cartItems.map((item) => (
              <div className="luxe-panel p-3 p-md-4" key={item.id}>
                <div className="row g-3 align-items-center">
                  <div className="col-4 col-sm-3">
                    <Link to={`/product/${item.slug || item.product_id}`}>
                      <JewelImage
                        src={item.image_url}
                        alt={item.name}
                        className="rounded-3"
                        style={{ width: "100%", height: "110px" }}
                      />
                    </Link>
                  </div>
                  <div className="col-8 col-sm-5">
                    <Link to={`/product/${item.slug || item.product_id}`}>
                      <h3 className="h5 mb-1">{item.name}</h3>
                    </Link>
                    <div className="small text-muted mb-2">
                      Size: {item.selected_size} {item.material ? `· ${item.material}` : ""}
                    </div>
                    <div className="fw-bold" style={{ color: "var(--gold-dark)" }}>
                      {formatINR(item.price)}
                    </div>
                  </div>
                  <div className="col-12 col-sm-4 d-flex align-items-center justify-content-between justify-content-sm-end gap-3">
                    <div className="btn-group border rounded-pill overflow-hidden">
                      <button
                        type="button"
                        className="btn btn-sm btn-light px-3"
                        onClick={() => handleQty(item.id, item.quantity - 1)}
                      >
                        −
                      </button>
                      <span className="px-3 py-1 fw-semibold small d-inline-flex align-items-center">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        className="btn btn-sm btn-light px-3"
                        onClick={() => handleQty(item.id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>

                    <div className="text-end">
                      <div className="fw-bold">{formatINR(item.price * item.quantity)}</div>
                      <button
                        type="button"
                        onClick={() => removeFromCart(item.id)}
                        className="btn btn-sm btn-link text-danger p-0 text-decoration-none d-inline-flex align-items-center gap-1"
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="col-lg-4">
          <div className="luxe-panel p-4">
            <h2 className="h4 mb-3">Order Summary</h2>
            <div className="d-flex flex-column gap-2 small mb-3 pb-3 border-bottom">
              <div className="d-flex justify-content-between">
                <span className="text-secondary">Subtotal</span>
                <span className="fw-semibold">{formatINR(cartSubtotal)}</span>
              </div>
              {cartSavings > 0 && (
                <div className="d-flex justify-content-between text-success">
                  <span>Privilege Savings</span>
                  <span>−{formatINR(cartSavings)}</span>
                </div>
              )}
              <div className="d-flex justify-content-between">
                <span className="text-secondary">Insured Shipping</span>
                <span className="fw-semibold">
                  {shippingFee === 0 ? "Complimentary" : formatINR(shippingFee)}
                </span>
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-baseline mb-4">
              <span className="fw-bold">Estimated Total</span>
              <span className="fs-4 fw-bold" style={{ color: "var(--gold-dark)" }}>
                {formatINR(cartTotal)}
              </span>
            </div>

            <Link to="/checkout" className="btn-luxe-dark w-100 mb-2">
              Proceed to Checkout <ArrowRight size={16} />
            </Link>
            <Link to="/shop" className="btn-luxe-outline w-100">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CartPage;
