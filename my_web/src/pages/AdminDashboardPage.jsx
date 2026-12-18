import { useCallback, useEffect, useState } from "react";
import {
  IndianRupee,
  Mail,
  Package,
  Pencil,
  Plus,
  ShoppingBag,
  Trash2,
  Users,
} from "lucide-react";
import JewelImage from "../Component/JewelImage";
import { useStore } from "../context/contexts";
import { apiFetch, formatINR } from "../services/api";

const EMPTY_PRODUCT = {
  category_id: "",
  name: "",
  description: "",
  price: "",
  original_price: "",
  material: "",
  purity: "18K BIS Hallmarked",
  sizes: "6, 7, 8, 9",
  stock: 10,
  image_url: "",
  is_featured: false,
  is_bestseller: false,
  is_new_arrival: true,
};

function AdminDashboardPage() {
  const { categories, loadCategories, notify } = useStore();
  const [tab, setTab] = useState("overview");
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalCustomers: 0,
    totalOrders: 0,
    totalRevenue: 0,
    unreadMessages: 0,
  });
  const [recentOrders, setRecentOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [orderStatuses, setOrderStatuses] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editingId, setEditingId] = useState(null);
  const [productForm, setProductForm] = useState(EMPTY_PRODUCT);
  const [savingProduct, setSavingProduct] = useState(false);

  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryDesc, setNewCategoryDesc] = useState("");
  const [newCategoryImg, setNewCategoryImg] = useState("");

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [statsRes, prodRes, ordRes, custRes, msgRes] = await Promise.all([
        apiFetch("/api/admin/stats"),
        apiFetch("/api/products"),
        apiFetch("/api/admin/orders"),
        apiFetch("/api/admin/customers"),
        apiFetch("/api/admin/messages"),
      ]);
      setStats(statsRes.stats);
      setRecentOrders(statsRes.recentOrders || []);
      setProducts(prodRes.products || []);
      setOrders(ordRes.orders || []);
      setOrderStatuses(ordRes.statuses || []);
      setCustomers(custRes.customers || []);
      setMessages(msgRes.messages || []);
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setLoading(false);
    }
  }, [notify]);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch("/api/admin/stats"),
      apiFetch("/api/products"),
      apiFetch("/api/admin/orders"),
      apiFetch("/api/admin/customers"),
      apiFetch("/api/admin/messages"),
    ])
      .then(([statsRes, prodRes, ordRes, custRes, msgRes]) => {
        if (!active) return;
        setStats(statsRes.stats);
        setRecentOrders(statsRes.recentOrders || []);
        setProducts(prodRes.products || []);
        setOrders(ordRes.orders || []);
        setOrderStatuses(ordRes.statuses || []);
        setCustomers(custRes.customers || []);
        setMessages(msgRes.messages || []);
      })
      .catch((err) => {
        if (active) notify(err.message, "error");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [notify]);

  const startEditProduct = (prod) => {
    setEditingId(prod.id);
    setProductForm({
      category_id: prod.category_id || "",
      name: prod.name,
      description: prod.description,
      price: prod.price,
      original_price: prod.original_price || "",
      material: prod.material || "",
      purity: prod.purity || "",
      sizes: Array.isArray(prod.sizes) ? prod.sizes.join(", ") : "Standard",
      stock: prod.stock,
      image_url: prod.image_url,
      is_featured: Boolean(prod.is_featured),
      is_bestseller: Boolean(prod.is_bestseller),
      is_new_arrival: Boolean(prod.is_new_arrival),
    });
    setTab("products");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetProductForm = () => {
    setEditingId(null);
    setProductForm(EMPTY_PRODUCT);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setSavingProduct(true);
    try {
      const payload = {
        ...productForm,
        category_id: productForm.category_id ? Number(productForm.category_id) : null,
        price: Number(productForm.price),
        original_price: productForm.original_price ? Number(productForm.original_price) : null,
        stock: Number(productForm.stock),
      };

      if (editingId) {
        await apiFetch(`/api/products/${editingId}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        notify("Product updated.");
      } else {
        await apiFetch("/api/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        notify("New product added to catalog.");
      }
      resetProductForm();
      await loadAdminData();
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Delete "${name}" from catalog?`)) return;
    try {
      await apiFetch(`/api/products/${id}`, { method: "DELETE" });
      notify("Product deleted.");
      await loadAdminData();
    } catch (err) {
      notify(err.message, "error");
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    try {
      await apiFetch("/api/categories", {
        method: "POST",
        body: JSON.stringify({
          name: newCategoryName,
          description: newCategoryDesc,
          image_url: newCategoryImg,
        }),
      });
      setNewCategoryName("");
      setNewCategoryDesc("");
      setNewCategoryImg("");
      notify("Category created.");
      await loadCategories();
    } catch (err) {
      notify(err.message, "error");
    }
  };

  const handleDeleteCategory = async (id, name) => {
    if (!window.confirm(`Delete category "${name}"?`)) return;
    try {
      await apiFetch(`/api/categories/${id}`, { method: "DELETE" });
      notify("Category deleted.");
      await loadCategories();
    } catch (err) {
      notify(err.message, "error");
    }
  };

  const handleOrderStatusChange = async (orderId, nextStatus) => {
    try {
      await apiFetch(`/api/admin/orders/${orderId}/status`, {
        method: "PUT",
        body: JSON.stringify({ order_status: nextStatus }),
      });
      notify(`Order updated to ${nextStatus}.`);
      await loadAdminData();
    } catch (err) {
      notify(err.message, "error");
    }
  };

  const handleMessageStatusChange = async (id, status) => {
    try {
      await apiFetch(`/api/admin/messages/${id}/status`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });
      notify("Inquiry status updated.");
      await loadAdminData();
    } catch (err) {
      notify(err.message, "error");
    }
  };

  return (
    <div className="container py-5">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <div className="section-eyebrow mb-1">Atelier Operations</div>
          <h1 className="section-title mb-0">LUXE JEWELS Admin Dashboard</h1>
        </div>
        <button type="button" onClick={loadAdminData} className="btn-luxe-outline">
          Refresh Data
        </button>
      </div>

      {/* Stat Cards */}
      <div className="row g-3 mb-4">
        {[
          { label: "Total Products", value: stats.totalProducts, icon: ShoppingBag },
          { label: "Total Customers", value: stats.totalCustomers, icon: Users },
          { label: "Total Orders", value: stats.totalOrders, icon: Package },
          { label: "Revenue (Excl. Cancelled)", value: formatINR(stats.totalRevenue), icon: IndianRupee },
        ].map((card) => (
          <div className="col-6 col-lg-3" key={card.label}>
            <div className="luxe-panel p-3 p-md-4 h-100">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <span className="small text-secondary">{card.label}</span>
                <card.icon size={18} style={{ color: "var(--gold-dark)" }} />
              </div>
              <div className="font-serif fs-2 fw-bold">{card.value}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Navigation Tabs */}
      <div className="d-flex flex-wrap gap-2 mb-4">
        {[
          { id: "overview", label: "Overview" },
          { id: "products", label: `Products (${products.length})` },
          { id: "categories", label: `Categories (${categories.length})` },
          { id: "orders", label: `Orders (${orders.length})` },
          { id: "customers", label: `Customers (${customers.length})` },
          { id: "messages", label: `Inquiries (${messages.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`btn rounded-pill px-4 ${
              tab === item.id ? "btn-dark" : "btn-outline-secondary"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="luxe-panel text-center py-5 text-secondary">Loading admin records...</div>
      ) : (
        <>
          {tab === "overview" && (
            <div className="luxe-panel p-4">
              <h2 className="h4 mb-3">Recent Orders</h2>
              {recentOrders.length === 0 ? (
                <p className="text-secondary mb-0">No orders placed yet.</p>
              ) : (
                <div className="table-responsive">
                  <table className="table align-middle mb-0">
                    <thead>
                      <tr>
                        <th>Order #</th>
                        <th>Customer</th>
                        <th>Status</th>
                        <th>Total</th>
                        <th>Date</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentOrders.map((o) => (
                        <tr key={o.id}>
                          <td className="fw-semibold">{o.order_number}</td>
                          <td>{o.customer_name}</td>
                          <td>
                            <span className="badge bg-dark text-warning rounded-pill">
                              {o.order_status}
                            </span>
                          </td>
                          <td>{formatINR(o.total_amount)}</td>
                          <td className="small text-muted">
                            {new Date(o.created_at).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {tab === "products" && (
            <div className="row g-4">
              <div className="col-lg-5">
                <div className="luxe-panel p-4">
                  <h2 className="h4 mb-3">
                    {editingId ? "Edit Jewellery Product" : "Add New Product"}
                  </h2>
                  <form onSubmit={handleSaveProduct} className="d-flex flex-column gap-3">
                    <div>
                      <label className="small fw-semibold mb-1 d-block">Product Name *</label>
                      <input
                        type="text"
                        className="luxe-input"
                        value={productForm.name}
                        onChange={(e) => setProductForm((p) => ({ ...p, name: e.target.value }))}
                        required
                      />
                    </div>

                    <div className="row g-2">
                      <div className="col-6">
                        <label className="small fw-semibold mb-1 d-block">Category</label>
                        <select
                          className="luxe-select"
                          value={productForm.category_id}
                          onChange={(e) =>
                            setProductForm((p) => ({ ...p, category_id: e.target.value }))
                          }
                        >
                          <option value="">Select Category</option>
                          {categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="col-6">
                        <label className="small fw-semibold mb-1 d-block">Stock *</label>
                        <input
                          type="number"
                          min="0"
                          className="luxe-input"
                          value={productForm.stock}
                          onChange={(e) => setProductForm((p) => ({ ...p, stock: e.target.value }))}
                          required
                        />
                      </div>
                    </div>

                    <div className="row g-2">
                      <div className="col-6">
                        <label className="small fw-semibold mb-1 d-block">Price (INR) *</label>
                        <input
                          type="number"
                          min="1"
                          className="luxe-input"
                          value={productForm.price}
                          onChange={(e) => setProductForm((p) => ({ ...p, price: e.target.value }))}
                          required
                        />
                      </div>
                      <div className="col-6">
                        <label className="small fw-semibold mb-1 d-block">Original Price</label>
                        <input
                          type="number"
                          min="0"
                          className="luxe-input"
                          value={productForm.original_price}
                          onChange={(e) =>
                            setProductForm((p) => ({ ...p, original_price: e.target.value }))
                          }
                        />
                      </div>
                    </div>

                    <div>
                      <label className="small fw-semibold mb-1 d-block">Image URL *</label>
                      <input
                        type="url"
                        className="luxe-input"
                        placeholder="https://images.unsplash.com/..."
                        value={productForm.image_url}
                        onChange={(e) =>
                          setProductForm((p) => ({ ...p, image_url: e.target.value }))
                        }
                        required
                      />
                    </div>

                    <div className="row g-2">
                      <div className="col-6">
                        <label className="small fw-semibold mb-1 d-block">Material</label>
                        <input
                          type="text"
                          className="luxe-input"
                          value={productForm.material}
                          onChange={(e) =>
                            setProductForm((p) => ({ ...p, material: e.target.value }))
                          }
                        />
                      </div>
                      <div className="col-6">
                        <label className="small fw-semibold mb-1 d-block">Purity</label>
                        <input
                          type="text"
                          className="luxe-input"
                          value={productForm.purity}
                          onChange={(e) =>
                            setProductForm((p) => ({ ...p, purity: e.target.value }))
                          }
                        />
                      </div>
                    </div>

                    <div>
                      <label className="small fw-semibold mb-1 d-block">
                        Sizes (comma separated)
                      </label>
                      <input
                        type="text"
                        className="luxe-input"
                        value={productForm.sizes}
                        onChange={(e) => setProductForm((p) => ({ ...p, sizes: e.target.value }))}
                      />
                    </div>

                    <div>
                      <label className="small fw-semibold mb-1 d-block">Description *</label>
                      <textarea
                        rows={3}
                        className="luxe-input"
                        value={productForm.description}
                        onChange={(e) =>
                          setProductForm((p) => ({ ...p, description: e.target.value }))
                        }
                        required
                      />
                    </div>

                    <div className="d-flex flex-wrap gap-3 small">
                      <label className="d-flex align-items-center gap-1">
                        <input
                          type="checkbox"
                          checked={productForm.is_featured}
                          onChange={(e) =>
                            setProductForm((p) => ({ ...p, is_featured: e.target.checked }))
                          }
                        />
                        Featured
                      </label>
                      <label className="d-flex align-items-center gap-1">
                        <input
                          type="checkbox"
                          checked={productForm.is_bestseller}
                          onChange={(e) =>
                            setProductForm((p) => ({ ...p, is_bestseller: e.target.checked }))
                          }
                        />
                        Bestseller
                      </label>
                      <label className="d-flex align-items-center gap-1">
                        <input
                          type="checkbox"
                          checked={productForm.is_new_arrival}
                          onChange={(e) =>
                            setProductForm((p) => ({ ...p, is_new_arrival: e.target.checked }))
                          }
                        />
                        New Arrival
                      </label>
                    </div>

                    <div className="d-flex gap-2">
                      <button type="submit" disabled={savingProduct} className="btn-luxe-dark flex-grow-1">
                        <Plus size={15} />
                        {savingProduct
                          ? "Saving..."
                          : editingId
                          ? "Update Product"
                          : "Add Product"}
                      </button>
                      {editingId && (
                        <button
                          type="button"
                          onClick={resetProductForm}
                          className="btn-luxe-outline"
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  </form>
                </div>
              </div>

              <div className="col-lg-7">
                <div className="luxe-panel p-4">
                  <h2 className="h4 mb-3">Catalogue Inventory</h2>
                  <div className="table-responsive">
                    <table className="table align-middle mb-0">
                      <thead>
                        <tr>
                          <th>Product</th>
                          <th>Price</th>
                          <th>Stock</th>
                          <th className="text-end">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {products.map((p) => (
                          <tr key={p.id}>
                            <td>
                              <div className="d-flex align-items-center gap-2">
                                <JewelImage
                                  src={p.image_url}
                                  alt={p.name}
                                  className="rounded-2"
                                  style={{ width: "42px", height: "42px" }}
                                />
                                <div>
                                  <div className="fw-semibold small">{p.name}</div>
                                  <div className="small text-muted">{p.category_name}</div>
                                </div>
                              </div>
                            </td>
                            <td className="small fw-semibold">{formatINR(p.price)}</td>
                            <td className="small">{p.stock}</td>
                            <td className="text-end">
                              <button
                                type="button"
                                onClick={() => startEditProduct(p)}
                                className="btn btn-sm btn-outline-dark me-1"
                                aria-label="Edit"
                              >
                                <Pencil size={13} />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(p.id, p.name)}
                                className="btn btn-sm btn-outline-danger"
                                aria-label="Delete"
                              >
                                <Trash2 size={13} />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "categories" && (
            <div className="row g-4">
              <div className="col-lg-5">
                <div className="luxe-panel p-4">
                  <h2 className="h4 mb-3">Add Category</h2>
                  <form onSubmit={handleCreateCategory} className="d-flex flex-column gap-3">
                    <input
                      type="text"
                      className="luxe-input"
                      placeholder="Category Name (e.g. Platinum Bands)"
                      value={newCategoryName}
                      onChange={(e) => setNewCategoryName(e.target.value)}
                      required
                    />
                    <textarea
                      rows={2}
                      className="luxe-input"
                      placeholder="Short description"
                      value={newCategoryDesc}
                      onChange={(e) => setNewCategoryDesc(e.target.value)}
                    />
                    <input
                      type="url"
                      className="luxe-input"
                      placeholder="Image URL (optional)"
                      value={newCategoryImg}
                      onChange={(e) => setNewCategoryImg(e.target.value)}
                    />
                    <button type="submit" className="btn-luxe-dark">
                      Create Category
                    </button>
                  </form>
                </div>
              </div>
              <div className="col-lg-7">
                <div className="luxe-panel p-4">
                  <h2 className="h4 mb-3">Active Categories</h2>
                  <div className="d-flex flex-column gap-2">
                    {categories.map((cat) => (
                      <div
                        key={cat.id}
                        className="d-flex justify-content-between align-items-center p-3 border rounded-3"
                      >
                        <div>
                          <div className="fw-semibold">{cat.name}</div>
                          <div className="small text-muted">
                            {cat.product_count} products · /{cat.slug}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeleteCategory(cat.id, cat.name)}
                          className="btn btn-sm btn-outline-danger"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === "orders" && (
            <div className="luxe-panel p-4">
              <h2 className="h4 mb-3">Customer Orders</h2>
              {orders.length === 0 ? (
                <p className="text-secondary mb-0">No orders placed yet.</p>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {orders.map((order) => (
                    <div key={order.id} className="border rounded-4 p-3">
                      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                        <div>
                          <strong>{order.order_number}</strong> · {order.customer_name} (
                          {order.customer_email})
                        </div>
                        <div className="d-flex align-items-center gap-2">
                          <strong style={{ color: "var(--gold-dark)" }}>
                            {formatINR(order.total_amount)}
                          </strong>
                          <select
                            className="form-select form-select-sm"
                            style={{ width: "auto" }}
                            value={order.order_status}
                            onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                          >
                            {orderStatuses.map((s) => (
                              <option key={s} value={s}>
                                {s}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                      <div className="small text-muted">
                        Ship to: {order.shipping_address}, {order.city}, {order.state} -{" "}
                        {order.pincode} · {order.payment_method}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "customers" && (
            <div className="luxe-panel p-4">
              <h2 className="h4 mb-3">Registered Users</h2>
              <div className="table-responsive">
                <table className="table align-middle mb-0">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Role</th>
                      <th>Orders</th>
                      <th>Total Spent</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((c) => (
                      <tr key={c.id}>
                        <td className="fw-semibold">{c.name}</td>
                        <td className="small">{c.email}</td>
                        <td>
                          <span
                            className={`badge rounded-pill ${
                              c.role === "admin" ? "bg-dark text-warning" : "bg-secondary-subtle text-dark"
                            }`}
                          >
                            {c.role}
                          </span>
                        </td>
                        <td>{c.order_count}</td>
                        <td>{formatINR(c.total_spent)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === "messages" && (
            <div className="luxe-panel p-4">
              <div className="d-flex align-items-center gap-2 mb-3">
                <Mail size={18} style={{ color: "var(--gold-dark)" }} />
                <h2 className="h4 mb-0">Concierge Contact Inquiries</h2>
              </div>
              {messages.length === 0 ? (
                <p className="text-secondary mb-0">No contact inquiries yet.</p>
              ) : (
                <div className="d-flex flex-column gap-3">
                  {messages.map((m) => (
                    <div key={m.id} className="border rounded-4 p-3">
                      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                        <div>
                          <strong>{m.subject}</strong> — {m.name} ({m.email})
                        </div>
                        <select
                          className="form-select form-select-sm"
                          style={{ width: "auto" }}
                          value={m.status}
                          onChange={(e) => handleMessageStatusChange(m.id, e.target.value)}
                        >
                          <option value="New">New</option>
                          <option value="Replied">Replied</option>
                          <option value="Archived">Archived</option>
                        </select>
                      </div>
                      <p className="small text-secondary mb-0">{m.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default AdminDashboardPage;
