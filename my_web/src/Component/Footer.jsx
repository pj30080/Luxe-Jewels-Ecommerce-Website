import { Link } from "react-router-dom";
import { Diamond, Mail, MapPin, Phone, RefreshCw } from "lucide-react";
import { useStore } from "../context/contexts";

function Footer() {
  const { backendHealth, checkBackendHealth } = useStore();
  const statusDot =
    backendHealth.status === "connected"
      ? "🟢"
      : backendHealth.status === "connecting..."
      ? "🟠"
      : "🔴";
  return (
    <footer className="luxe-footer pt-5 pb-4 mt-auto">
      <div className="container">
        <div className="row g-4 pb-4 border-bottom border-secondary border-opacity-25">
          <div className="col-lg-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <Diamond size={20} style={{ color: "var(--gold)" }} />
              <span className="font-serif fs-4 fw-bold text-white" style={{ letterSpacing: "0.14em" }}>
                LUXE JEWELS
              </span>
            </div>
            <p className="small text-secondary mb-3" style={{ maxWidth: "340px" }}>
              Fine contemporary and heritage jewellery crafted in BIS 916 hallmarked gold,
              freshwater pearls, and IGI-certified diamonds.
            </p>
            <div className="small d-flex flex-column gap-1 text-secondary">
              <span className="d-inline-flex align-items-center gap-2">
                <MapPin size={14} style={{ color: "var(--gold)" }} /> 42 Heritage Square, Zaveri
                Bazaar, Mumbai 400002
              </span>
              <span className="d-inline-flex align-items-center gap-2">
                <Phone size={14} style={{ color: "var(--gold)" }} /> +91 98200 11223
              </span>
              <span className="d-inline-flex align-items-center gap-2">
                <Mail size={14} style={{ color: "var(--gold)" }} /> concierge@luxejewels.in
              </span>
            </div>
          </div>

          <div className="col-6 col-md-4 col-lg-2">
            <h4 className="h6 text-white text-uppercase mb-3" style={{ letterSpacing: "0.1em" }}>
              Collections
            </h4>
            <ul className="list-unstyled d-flex flex-column gap-2 small">
              <li>
                <Link to="/shop?category=diamond-rings" className="luxe-footer-link">
                  Diamond Rings
                </Link>
              </li>
              <li>
                <Link to="/shop?category=gold-necklaces" className="luxe-footer-link">
                  Gold Necklaces
                </Link>
              </li>
              <li>
                <Link to="/shop?category=pearl-earrings" className="luxe-footer-link">
                  Pearl Earrings
                </Link>
              </li>
              <li>
                <Link to="/shop?category=gold-bracelets" className="luxe-footer-link">
                  Gold Bracelets
                </Link>
              </li>
              <li>
                <Link to="/shop?category=wedding-jewellery" className="luxe-footer-link">
                  Wedding Jewellery
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-6 col-md-4 col-lg-3">
            <h4 className="h6 text-white text-uppercase mb-3" style={{ letterSpacing: "0.1em" }}>
              Maison
            </h4>
            <ul className="list-unstyled d-flex flex-column gap-2 small">
              <li>
                <Link to="/about" className="luxe-footer-link">
                  About Us &amp; Craftsmanship
                </Link>
              </li>
              <li>
                <Link to="/features" className="luxe-footer-link">
                  Why Choose Luxe Jewels
                </Link>
              </li>
              <li>
                <Link to="/offers" className="luxe-footer-link">
                  Exclusive Offers
                </Link>
              </li>
              <li>
                <Link to="/services" className="luxe-footer-link">
                  Customization &amp; Jewellery Care
                </Link>
              </li>
              <li>
                <Link to="/contact" className="luxe-footer-link">
                  Contact Concierge
                </Link>
              </li>
            </ul>
          </div>

          <div className="col-md-4 col-lg-3">
            <h4 className="h6 text-white text-uppercase mb-3" style={{ letterSpacing: "0.1em" }}>
              Client Services
            </h4>
            <ul className="list-unstyled d-flex flex-column gap-2 small">
              <li>
                <Link to="/account" className="luxe-footer-link">
                  My Profile &amp; Order History
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="luxe-footer-link">
                  Saved Wishlist
                </Link>
              </li>
              <li>
                <Link to="/cart" className="luxe-footer-link">
                  Shopping Bag
                </Link>
              </li>
              <li>
                <Link to="/login" className="luxe-footer-link">
                  Customer Sign In / Register
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="d-flex flex-wrap justify-content-between align-items-center pt-3 small text-secondary gap-2">
          <span>© {new Date().getFullYear()} LUXE JEWELS Atelier. All Rights Reserved.</span>
          <div className="d-flex flex-wrap align-items-center gap-3">
            <span>BIS Hallmarked Gold · IGI Certified Diamonds</span>
            <span
              className="backend-status-pill text-light"
              title={
                backendHealth.error ||
                (backendHealth.driver ? `Database: ${backendHealth.driver}` : "Checking API")
              }
            >
              <span>Backend:</span>
              <span>{statusDot}</span>
              <span>{backendHealth.status}</span>
            </span>
            {backendHealth.status !== "connected" && (
              <button
                type="button"
                onClick={checkBackendHealth}
                className="btn btn-sm btn-outline-warning py-0 px-2 rounded-pill d-inline-flex align-items-center gap-1"
                style={{ fontSize: "0.72rem" }}
              >
                <RefreshCw size={12} /> Retry
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
