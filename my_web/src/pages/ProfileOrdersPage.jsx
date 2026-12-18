import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Package, ShieldCheck, User } from "lucide-react";
import { useAuth, useStore } from "../context/contexts";
import { apiFetch, formatINR } from "../services/api";

function ProfileOrdersPage() {
  const { user, isAdmin, updateProfile } = useAuth();
  const { notify } = useStore();

  const [profileForm, setProfileForm] = useState(() => ({
    name: user?.name || "",
    phone: user?.phone || "",
    address: user?.address || "",
    city: user?.city || "",
    state: user?.state || "",
    pincode: user?.pincode || "",
  }));
  const [saving, setSaving] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function loadOrders() {
      setLoadingOrders(true);
      try {
        const data = await apiFetch("/api/orders/my");
        if (mounted) setOrders(data.orders || []);
      } catch {
        // Handled gracefully
      } finally {
        if (mounted) setLoadingOrders(false);
      }
    }
    loadOrders();
    return () => {
      mounted = false;
    };
  }, []);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(profileForm);
      notify("Profile details saved.");
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <div className="section-eyebrow mb-1">Client Account</div>
          <h1 className="section-title mb-0">Welcome, {user?.name}</h1>
        </div>
        {isAdmin && (
          <Link to="/admin" className="btn-luxe-gold">
            <ShieldCheck size={16} /> Open Admin Dashboard
          </Link>
        )}
      </div>

      <div className="row g-4">
        {/* Profile Form */}
        <div className="col-lg-4">
          <div className="luxe-panel p-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <User size={19} style={{ color: "var(--gold-dark)" }} />
              <h2 className="h4 mb-0">Profile &amp; Address</h2>
            </div>

            <form onSubmit={handleSaveProfile} className="d-flex flex-column gap-3">
              <div>
                <label className="small fw-semibold mb-1 d-block">Full Name</label>
                <input
                  type="text"
                  className="luxe-input"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))}
                  required
                />
              </div>
              <div>
                <label className="small fw-semibold mb-1 d-block">Email</label>
                <input type="email" className="luxe-input bg-light" value={user?.email || ""} disabled />
              </div>
              <div>
                <label className="small fw-semibold mb-1 d-block">Phone</label>
                <input
                  type="tel"
                  className="luxe-input"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))}
                />
              </div>
              <div>
                <label className="small fw-semibold mb-1 d-block">Default Shipping Address</label>
                <input
                  type="text"
                  className="luxe-input"
                  value={profileForm.address}
                  onChange={(e) => setProfileForm((p) => ({ ...p, address: e.target.value }))}
                />
              </div>
              <div className="row g-2">
                <div className="col-6">
                  <input
                    type="text"
                    className="luxe-input"
                    placeholder="City"
                    value={profileForm.city}
                    onChange={(e) => setProfileForm((p) => ({ ...p, city: e.target.value }))}
                  />
                </div>
                <div className="col-6">
                  <input
                    type="text"
                    className="luxe-input"
                    placeholder="State"
                    value={profileForm.state}
                    onChange={(e) => setProfileForm((p) => ({ ...p, state: e.target.value }))}
                  />
                </div>
              </div>
              <div>
                <input
                  type="text"
                  className="luxe-input"
                  placeholder="PIN Code"
                  value={profileForm.pincode}
                  onChange={(e) => setProfileForm((p) => ({ ...p, pincode: e.target.value }))}
                />
              </div>
              <button type="submit" disabled={saving} className="btn-luxe-dark">
                {saving ? "Saving..." : "Save Profile"}
              </button>
            </form>
          </div>
        </div>

        {/* Order History */}
        <div className="col-lg-8">
          <div className="luxe-panel p-4">
            <div className="d-flex align-items-center gap-2 mb-4">
              <Package size={19} style={{ color: "var(--gold-dark)" }} />
              <h2 className="h4 mb-0">Order History ({orders.length})</h2>
            </div>

            {loadingOrders ? (
              <div className="text-center py-4 text-secondary">Loading orders...</div>
            ) : orders.length === 0 ? (
              <div className="text-center py-4">
                <p className="text-secondary mb-3">You have not placed any orders yet.</p>
                <Link to="/shop" className="btn-luxe-outline">
                  Start Shopping
                </Link>
              </div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {orders.map((order) => (
                  <div key={order.id} className="border rounded-4 p-3 p-md-4 bg-white">
                    <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 pb-2 mb-3 border-bottom">
                      <div>
                        <span className="fw-bold">{order.order_number}</span>
                        <span className="small text-muted ms-2">
                          · {new Date(order.created_at).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="d-flex align-items-center gap-2">
                        <span className="badge bg-dark text-warning rounded-pill">
                          {order.order_status}
                        </span>
                        <strong style={{ color: "var(--gold-dark)" }}>
                          {formatINR(order.total_amount)}
                        </strong>
                      </div>
                    </div>

                    <div className="d-flex flex-column gap-2 small">
                      {order.items?.map((item) => (
                        <div
                          key={item.id}
                          className="d-flex justify-content-between align-items-center"
                        >
                          <span>
                            {item.product_name} ({item.selected_size}) × {item.quantity}
                          </span>
                          <span className="fw-semibold">{formatINR(item.line_total)}</span>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 pt-2 border-top small text-muted">
                      Delivering to: {order.shipping_address}, {order.city}, {order.state} -{" "}
                      {order.pincode} · Payment: {order.payment_method}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default ProfileOrdersPage;
