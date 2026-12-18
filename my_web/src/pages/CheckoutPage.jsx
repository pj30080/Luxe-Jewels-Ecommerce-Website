import { useState } from "react";
import { Link } from "react-router-dom";
import { CheckCircle2, Info, Lock, ShieldCheck } from "lucide-react";
import JewelImage from "../Component/JewelImage";
import { useAuth, useStore } from "../context/contexts";
import { apiFetch, formatINR } from "../services/api";

function CheckoutPage() {
  const { user } = useAuth();
  const {
    cartItems,
    cartSubtotal,
    cartSavings,
    shippingFee,
    cartTotal,
    clearCart,
    notify,
  } = useStore();

  const [form, setForm] = useState(() => ({
    customer_name: user?.name || "",
    customer_email: user?.email || "",
    customer_phone: user?.phone || "",
    shipping_address: user?.address || "",
    city: user?.city || "",
    state: user?.state || "",
    pincode: user?.pincode || "",
    payment_method: "Cash on Delivery",
    notes: "",
  }));

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setError("");

    if (cartItems.length === 0) {
      setError("Your shopping bag is empty.");
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiFetch("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          ...form,
          items: cartItems.map((item) => ({
            product_id: item.product_id,
            quantity: item.quantity,
            selected_size: item.selected_size,
          })),
        }),
      });
      await clearCart();
      setConfirmedOrder(data.order);
      notify(`Order ${data.order.order_number} placed!`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="container py-5">
        <div className="luxe-panel mx-auto p-4 p-md-5 text-center" style={{ maxWidth: "680px" }}>
          <CheckCircle2 size={54} className="text-success mb-3" />
          <div className="section-eyebrow mb-1">Order Confirmed</div>
          <h1 className="h2 mb-2">Thank You, {confirmedOrder.customer_name}</h1>
          <p className="text-secondary mb-3">
            Your order <strong>{confirmedOrder.order_number}</strong> has been recorded in our
            atelier queue.
          </p>

          <div className="alert alert-light border small text-start mb-4">
            <strong>Payment Method:</strong> {confirmedOrder.payment_method} (
            {confirmedOrder.payment_status === "cod_payable_on_delivery"
              ? "Pay upon insured delivery"
              : "Simulated demo preview — no real card or UPI payment was charged"}
            )
          </div>

          <div className="text-start border rounded-4 p-3 mb-4 bg-light">
            {confirmedOrder.items?.map((item, idx) => (
              <div
                key={`${item.product_id}-${idx}`}
                className="d-flex justify-content-between py-2 border-bottom small"
              >
                <span>
                  {item.product_name} ({item.selected_size}) × {item.quantity}
                </span>
                <strong>{formatINR(item.line_total)}</strong>
              </div>
            ))}
            <div className="d-flex justify-content-between pt-2 fw-bold">
              <span>Order Total</span>
              <span style={{ color: "var(--gold-dark)" }}>
                {formatINR(confirmedOrder.total_amount)}
              </span>
            </div>
          </div>

          <div className="d-flex flex-wrap justify-content-center gap-3">
            <Link to="/account" className="btn-luxe-dark">
              View Order History
            </Link>
            <Link to="/shop" className="btn-luxe-outline">
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="container py-5">
        <div className="luxe-panel text-center mx-auto py-5" style={{ maxWidth: "520px" }}>
          <h2 className="mb-2">Your Bag is Empty</h2>
          <p className="text-secondary mb-4">Add jewellery pieces before proceeding to checkout.</p>
          <Link to="/shop" className="btn-luxe-dark">
            Shop Collection
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-5">
      <div className="mb-4">
        <div className="section-eyebrow mb-1">Insured Checkout</div>
        <h1 className="section-title mb-0">Shipping &amp; Order Details</h1>
      </div>

      {error && <div className="alert alert-danger rounded-3">{error}</div>}

      <form onSubmit={handlePlaceOrder} className="row g-4 align-items-start">
        <div className="col-lg-7">
          <div className="luxe-panel p-4 p-md-5 mb-4">
            <h2 className="h4 mb-3">1. Customer &amp; Shipping Address</h2>
            <div className="row g-3">
              <div className="col-md-6">
                <label className="small fw-semibold mb-1 d-block">Recipient Full Name *</label>
                <input
                  type="text"
                  name="customer_name"
                  className="luxe-input"
                  value={form.customer_name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="small fw-semibold mb-1 d-block">Email *</label>
                <input
                  type="email"
                  name="customer_email"
                  className="luxe-input"
                  value={form.customer_email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="small fw-semibold mb-1 d-block">Phone Number *</label>
                <input
                  type="tel"
                  name="customer_phone"
                  className="luxe-input"
                  value={form.customer_phone}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="small fw-semibold mb-1 d-block">PIN Code *</label>
                <input
                  type="text"
                  name="pincode"
                  className="luxe-input"
                  value={form.pincode}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-12">
                <label className="small fw-semibold mb-1 d-block">Street Address / Apartment *</label>
                <input
                  type="text"
                  name="shipping_address"
                  className="luxe-input"
                  value={form.shipping_address}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="small fw-semibold mb-1 d-block">City *</label>
                <input
                  type="text"
                  name="city"
                  className="luxe-input"
                  value={form.city}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="small fw-semibold mb-1 d-block">State *</label>
                <input
                  type="text"
                  name="state"
                  className="luxe-input"
                  value={form.state}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-12">
                <label className="small fw-semibold mb-1 d-block">
                  Gift Note or Engraving Instructions (Optional)
                </label>
                <textarea
                  name="notes"
                  rows={2}
                  className="luxe-input"
                  value={form.notes}
                  onChange={handleChange}
                />
              </div>
            </div>
          </div>

          <div className="luxe-panel p-4 p-md-5">
            <h2 className="h4 mb-3">2. Payment Method</h2>
            <div className="alert alert-warning d-flex gap-2 align-items-start small rounded-3">
              <Info size={18} className="flex-shrink-0 mt-1" />
              <span>
                Online payment gateway credentials are not configured in local mode. Choosing
                Simulated Card or Simulated UPI records a demo order preview without charging real
                money.
              </span>
            </div>

            <div className="d-flex flex-column gap-2">
              {["Cash on Delivery", "Simulated UPI", "Simulated Card"].map((method) => (
                <label
                  key={method}
                  className={`p-3 rounded-3 border d-flex align-items-center gap-3 cursor-pointer ${
                    form.payment_method === method ? "border-dark bg-light" : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="payment_method"
                    value={method}
                    checked={form.payment_method === method}
                    onChange={handleChange}
                  />
                  <div>
                    <div className="fw-semibold small">{method}</div>
                    <div className="small text-muted">
                      {method === "Cash on Delivery"
                        ? "Pay via cash/POS upon insured OTP handoff"
                        : "Demo checkout flow — no real payment processed"}
                    </div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="luxe-panel p-4">
            <h2 className="h4 mb-3">Order Summary</h2>
            <div className="d-flex flex-column gap-3 mb-3 pb-3 border-bottom">
              {cartItems.map((item) => (
                <div key={item.id} className="d-flex justify-content-between align-items-center gap-2">
                  <div className="d-flex align-items-center gap-2">
                    <JewelImage
                      src={item.image_url}
                      alt={item.name}
                      className="rounded-2"
                      style={{ width: "48px", height: "48px" }}
                    />
                    <div className="small">
                      <div className="fw-semibold">{item.name}</div>
                      <div className="text-muted">
                        Size {item.selected_size} × {item.quantity}
                      </div>
                    </div>
                  </div>
                  <span className="small fw-bold">{formatINR(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="d-flex flex-column gap-2 small mb-3 pb-3 border-bottom">
              <div className="d-flex justify-content-between">
                <span className="text-secondary">Subtotal</span>
                <span>{formatINR(cartSubtotal)}</span>
              </div>
              {cartSavings > 0 && (
                <div className="d-flex justify-content-between text-success">
                  <span>Privilege Savings</span>
                  <span>−{formatINR(cartSavings)}</span>
                </div>
              )}
              <div className="d-flex justify-content-between">
                <span className="text-secondary">Insured Shipping</span>
                <span>{shippingFee === 0 ? "Complimentary" : formatINR(shippingFee)}</span>
              </div>
            </div>

            <div className="d-flex justify-content-between align-items-baseline mb-4">
              <span className="fw-bold">Total Payable</span>
              <span className="fs-4 fw-bold" style={{ color: "var(--gold-dark)" }}>
                {formatINR(cartTotal)}
              </span>
            </div>

            <button type="submit" disabled={submitting} className="btn-luxe-dark w-100 mb-3">
              <Lock size={16} />
              {submitting ? "Placing Order..." : "Confirm & Place Order"}
            </button>

            <div className="small text-muted text-center d-flex align-items-center justify-content-center gap-1">
              <ShieldCheck size={15} /> 100% Insured Transit &amp; BIS/IGI Certified
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}

export default CheckoutPage;
