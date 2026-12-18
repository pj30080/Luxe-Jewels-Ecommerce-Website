import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AlertTriangle, RefreshCw } from "lucide-react";
import Footer from "./Component/Footer";
import Login from "./Component/Login";
import Nav from "./Component/Nav";
import ProtectedRoute from "./Component/ProtectedRoute";
import QuickViewModal from "./Component/QuickViewModal";
import { AuthProvider } from "./context/AuthContext";
import { StoreProvider } from "./context/StoreContext";
import { useStore } from "./context/contexts";
import AboutPage from "./pages/AboutPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import CartPage from "./pages/CartPage";
import CheckoutPage from "./pages/CheckoutPage";
import ContactPage from "./pages/ContactPage";
import FeaturesPage from "./pages/FeaturesPage";
import HomePage from "./pages/HomePage";
import OffersPage from "./pages/OffersPage";
import ProductDetailPage from "./pages/ProductDetailPage";
import ProfileOrdersPage from "./pages/ProfileOrdersPage";
import ServicesPage from "./pages/ServicesPage";
import ShopPage from "./pages/ShopPage";
import WishlistPage from "./pages/WishlistPage";
import "./App.css";

function BackendConnectionBanner() {
  const { backendHealth, checkBackendHealth } = useStore();
  if (backendHealth.status !== "backend not reachable") return null;

  return (
    <div className="container pt-3">
      <div
        className="alert alert-danger d-flex flex-wrap align-items-center justify-content-between gap-2 rounded-4 mb-0"
        role="alert"
      >
        <div className="d-flex align-items-center gap-2 small">
          <AlertTriangle size={18} className="flex-shrink-0" />
          <span>
            <strong>Backend not reachable:</strong>{" "}
            {backendHealth.error || "Unable to reach the LUXE JEWELS API server on port 3000."}
          </span>
        </div>
        <button
          type="button"
          onClick={checkBackendHealth}
          className="btn btn-sm btn-outline-danger rounded-pill d-inline-flex align-items-center gap-1"
        >
          <RefreshCw size={13} /> Retry Connection
        </button>
      </div>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <StoreProvider>
          <Nav />
          <main className="luxe-main">
            <BackendConnectionBanner />
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/features" element={<FeaturesPage />} />
              <Route path="/shop" element={<ShopPage />} />
              <Route path="/products" element={<Navigate to="/shop" replace />} />
              <Route path="/product/:idOrSlug" element={<ProductDetailPage />} />
              <Route path="/offers" element={<OffersPage />} />
              <Route path="/price" element={<Navigate to="/offers" replace />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Login />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route
                path="/checkout"
                element={
                  <ProtectedRoute>
                    <CheckoutPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/account"
                element={
                  <ProtectedRoute>
                    <ProfileOrdersPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/admin"
                element={
                  <ProtectedRoute adminOnly>
                    <AdminDashboardPage />
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <Footer />
          <QuickViewModal />
        </StoreProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
