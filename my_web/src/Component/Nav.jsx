import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import {
  ChevronDown,
  Diamond,
  Heart,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  User,
  X,
} from "lucide-react";
import { useAuth, useStore } from "../context/contexts";

function Nav() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { categories, cartCount, wishlistItems } = useStore();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [collectionsOpen, setCollectionsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const navigate = useNavigate();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(q ? `/shop?search=${encodeURIComponent(q)}` : "/shop");
  };

  const closeMenus = () => {
    setMobileOpen(false);
    setCollectionsOpen(false);
  };

  return (
    <header className="luxe-navbar">
        <div className="container py-3">
          <div className="d-flex align-items-center justify-content-between gap-3">
            <Link to="/" className="luxe-brand" onClick={closeMenus}>
              <Diamond size={22} className="luxe-brand-mark" />
              <span>LUXE JEWELS</span>
            </Link>

            <nav className="d-none d-lg-flex align-items-center gap-1">
              <NavLink to="/" end className="luxe-nav-link">
                Home
              </NavLink>
              <NavLink to="/about" className="luxe-nav-link">
                About Us
              </NavLink>

              <div
                className="position-relative"
                onMouseEnter={() => setCollectionsOpen(true)}
                onMouseLeave={() => setCollectionsOpen(false)}
              >
                <button
                  type="button"
                  className="luxe-nav-link bg-transparent border-0 d-inline-flex align-items-center gap-1"
                  onClick={() => setCollectionsOpen((prev) => !prev)}
                >
                  Collections <ChevronDown size={14} />
                </button>
                {collectionsOpen && (
                  <div
                    className="position-absolute start-0 mt-1 p-2 rounded-4 bg-white border shadow"
                    style={{ minWidth: "240px", zIndex: 1050 }}
                  >
                    <Link
                      to="/shop"
                      className="d-block px-3 py-2 rounded-3 small fw-semibold text-dark"
                      onClick={closeMenus}
                    >
                      All Fine Jewellery
                    </Link>
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        to={`/shop?category=${cat.slug}`}
                        className="d-block px-3 py-2 rounded-3 small text-secondary"
                        onClick={closeMenus}
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <NavLink to="/shop" className="luxe-nav-link">
                Products
              </NavLink>
              <NavLink to="/offers" className="luxe-nav-link">
                Offers
              </NavLink>
              <NavLink to="/features" className="luxe-nav-link">
                Features
              </NavLink>
              <NavLink to="/services" className="luxe-nav-link">
                Services
              </NavLink>
              <NavLink to="/contact" className="luxe-nav-link">
                Contact
              </NavLink>
            </nav>

            <div className="d-flex align-items-center gap-2">
              <button
                type="button"
                className="luxe-icon-btn"
                aria-label="Search jewellery"
                onClick={() => setSearchOpen((prev) => !prev)}
              >
                <Search size={17} />
              </button>

              <Link
                to="/wishlist"
                className="luxe-icon-btn"
                aria-label="Wishlist"
                onClick={closeMenus}
              >
                <Heart size={17} />
                {wishlistItems.length > 0 && (
                  <span className="luxe-badge-count">{wishlistItems.length}</span>
                )}
              </Link>

              <Link
                to="/cart"
                className="luxe-icon-btn"
                aria-label="Shopping Cart"
                onClick={closeMenus}
              >
                <ShoppingBag size={17} />
                {cartCount > 0 && <span className="luxe-badge-count">{cartCount}</span>}
              </Link>

              {isAuthenticated ? (
                <div className="d-none d-lg-flex align-items-center gap-2 ms-1">
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="btn btn-sm btn-outline-dark rounded-pill d-inline-flex align-items-center gap-1"
                    >
                      <ShieldCheck size={14} /> Admin
                    </Link>
                  )}
                  <Link
                    to="/account"
                    className="btn-luxe-outline py-1 px-3 small"
                    title={user?.email}
                  >
                    <User size={15} /> {user?.name?.split(" ")[0]}
                  </Link>
                  <button
                    type="button"
                    onClick={() => {
                      logout();
                      navigate("/");
                    }}
                    className="btn btn-sm btn-link text-secondary text-decoration-none"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="d-none d-lg-inline-flex btn-luxe-dark py-2 px-3"
                  style={{ fontSize: "0.82rem" }}
                >
                  Login / Register
                </Link>
              )}

              <button
                type="button"
                className="luxe-icon-btn d-lg-none"
                aria-label="Toggle Menu"
                onClick={() => setMobileOpen((prev) => !prev)}
              >
                {mobileOpen ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>

          {searchOpen && (
            <form onSubmit={handleSearchSubmit} className="mt-3 pt-3 border-top">
              <div className="input-group">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Search diamond rings, 22K gold necklaces, pearl earrings..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  autoFocus
                />
                <button type="submit" className="btn-luxe-dark rounded-end px-4">
                  Search
                </button>
              </div>
            </form>
          )}

          {mobileOpen && (
            <div className="d-lg-none mt-3 pt-3 border-top d-flex flex-column gap-2">
              <NavLink to="/" end className="luxe-nav-link" onClick={closeMenus}>
                Home
              </NavLink>
              <NavLink to="/shop" className="luxe-nav-link" onClick={closeMenus}>
                Products &amp; Collections
              </NavLink>
              <NavLink to="/offers" className="luxe-nav-link" onClick={closeMenus}>
                Offers &amp; Exclusives
              </NavLink>
              <NavLink to="/about" className="luxe-nav-link" onClick={closeMenus}>
                About Us
              </NavLink>
              <NavLink to="/features" className="luxe-nav-link" onClick={closeMenus}>
                Features
              </NavLink>
              <NavLink to="/services" className="luxe-nav-link" onClick={closeMenus}>
                Services
              </NavLink>
              <NavLink to="/contact" className="luxe-nav-link" onClick={closeMenus}>
                Contact Us
              </NavLink>
              <div className="pt-2 border-top d-flex flex-wrap gap-2">
                {isAuthenticated ? (
                  <>
                    <Link to="/account" className="btn-luxe-outline py-2 px-3" onClick={closeMenus}>
                      My Account &amp; Orders
                    </Link>
                    {isAdmin && (
                      <Link to="/admin" className="btn-luxe-gold py-2 px-3" onClick={closeMenus}>
                        Admin Dashboard
                      </Link>
                    )}
                    <button
                      type="button"
                      className="btn btn-outline-danger rounded-pill px-3"
                      onClick={() => {
                        logout();
                        closeMenus();
                        navigate("/");
                      }}
                    >
                      Logout
                    </button>
                  </>
                ) : (
                  <Link to="/login" className="btn-luxe-dark w-100" onClick={closeMenus}>
                    Login / Register
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      </header>
  );
}

export default Nav;
