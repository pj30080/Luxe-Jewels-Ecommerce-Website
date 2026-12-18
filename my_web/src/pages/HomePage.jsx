import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  Gem,
  Lock,
  RefreshCcw,
  Sparkles,
  Star,
  Truck,
} from "lucide-react";
import JewelImage from "../Component/JewelImage";
import ProductCard from "../Component/ProductCard";
import { useStore } from "../context/contexts";
import { apiFetch } from "../services/api";

const TESTIMONIALS = [
  {
    name: "Ananya Sharma",
    city: "Mumbai",
    quote:
      "My Celeste Solitaire Ring arrived in a velvet vault box with full IGI certification. The craftsmanship rivals heritage maisons.",
    piece: "Celeste Solitaire Diamond Ring",
  },
  {
    name: "Vikram & Rhea Kapoor",
    city: "New Delhi",
    quote:
      "We curated our bridal choker and mangalsutra through LUXE JEWELS concierge. Insured delivery and sizing were effortless.",
    piece: "Maharani Bridal Choker",
  },
  {
    name: "Kavita Nair",
    city: "Bengaluru",
    quote:
      "The 22K Aurelia Necklace has such a luminous warm finish. Easily my most complimented heirloom piece.",
    piece: "Aurelia 22K Gold Necklace",
  },
];

function HomePage() {
  const { categories, notify, backendRevision } = useStore();
  const [bestsellers, setBestsellers] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    let mounted = true;
    async function loadHomeProducts() {
      setLoading(true);
      setLoadError("");
      try {
        const [bestRes, newRes] = await Promise.all([
          apiFetch("/api/products?bestseller=true"),
          apiFetch("/api/products?newArrival=true"),
        ]);
        if (mounted) {
          setBestsellers((bestRes.products || []).slice(0, 4));
          setNewArrivals((newRes.products || []).slice(0, 4));
        }
      } catch (err) {
        if (mounted) setLoadError(err.message);
      } finally {
        if (mounted) setLoading(false);
      }
    }
    loadHomeProducts();
    return () => {
      mounted = false;
    };
  }, [backendRevision]);

  const handleNewsletter = async (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) {
      notify("Please enter your email address.", "error");
      return;
    }
    setSubscribing(true);
    try {
      const res = await apiFetch("/api/newsletter", {
        method: "POST",
        body: JSON.stringify({ email: newsletterEmail.trim() }),
      });
      notify(res.message);
      setNewsletterEmail("");
    } catch (err) {
      notify(err.message, "error");
    } finally {
      setSubscribing(false);
    }
  };

  return (
    <div>
      {/* 1. Hero Section */}
      <section className="luxe-hero py-5">
        <div className="container py-lg-4">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <div className="luxe-hero-kicker mb-3">
                ATELIER COLLECTION · BIS 916 &amp; IGI CERTIFIED
              </div>
              <h1 className="luxe-hero-title mb-4">
                Timeless Elegance, Unforgettable Beauty
              </h1>
              <p className="lead text-light opacity-75 mb-4" style={{ maxWidth: "520px" }}>
                Discover luminous diamonds, 22K hallmarked gold, and hand-selected pearls
                crafted to celebrate life’s rarest milestones.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <Link to="/shop" className="btn-luxe-gold">
                  Shop Now <ArrowRight size={17} />
                </Link>
                <Link
                  to="/offers"
                  className="btn-luxe-outline text-white border-light border-opacity-25"
                >
                  Explore Collections
                </Link>
              </div>

              <div className="row g-3 mt-4 pt-3 border-top border-secondary border-opacity-25">
                <div className="col-4">
                  <div className="font-serif fs-3 text-white">100%</div>
                  <div className="small text-secondary">BIS Hallmarked Gold</div>
                </div>
                <div className="col-4">
                  <div className="font-serif fs-3 text-white">IGI</div>
                  <div className="small text-secondary">Certified Diamonds</div>
                </div>
                <div className="col-4">
                  <div className="font-serif fs-3 text-white">15-Day</div>
                  <div className="small text-secondary">Insured Returns</div>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="luxe-hero-image-wrap">
                <JewelImage
                  src="/images/products/maharani-heritage-bridal-choker.jpg"
                  alt="Luxury gold and diamond bridal jewellery"
                  lazy={false}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Featured Jewellery Collections */}
      <section className="py-5">
        <div className="container py-3">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
            <div>
              <div className="section-eyebrow mb-1">Curated Houses</div>
              <h2 className="section-title mb-0">Featured Jewellery Collections</h2>
            </div>
            <Link to="/shop" className="btn-luxe-outline">
              View All Jewellery <ArrowRight size={15} />
            </Link>
          </div>

          <div className="row g-4">
            {categories.map((cat) => (
              <div className="col-6 col-md-4 col-lg-2" key={cat.id}>
                <Link to={`/shop?category=${cat.slug}`} className="luxe-category-card shadow-sm">
                  <JewelImage
                    src={cat.image_url || "/images/jewellery-fallback.svg"}
                    alt={cat.name}
                  />
                  <div className="luxe-category-overlay">
                    <h3 className="h5 text-white mb-1">{cat.name}</h3>
                    <span className="small text-warning">
                      {cat.product_count} {cat.product_count === 1 ? "Piece" : "Pieces"}
                    </span>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Best-Selling Products */}
      <section className="py-5 bg-white border-top border-bottom">
        <div className="container py-3">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
            <div>
              <div className="section-eyebrow mb-1">Client Favourites</div>
              <h2 className="section-title mb-0">Best-Selling Treasures</h2>
            </div>
            <Link to="/shop?sort=rating" className="btn-luxe-outline">
              Shop Bestsellers <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className="text-center py-5 text-secondary">
              <div className="spinner-border spinner-border-sm text-warning me-2" role="status" />
              Loading signature pieces...
            </div>
          ) : loadError ? (
            <div className="text-center py-4 text-secondary">
              Signature pieces will appear automatically once the backend server is connected.
            </div>
          ) : (
            <div className="row g-4">
              {bestsellers.map((product) => (
                <div className="col-sm-6 col-lg-3" key={product.id}>
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. Exclusive Offers Banner */}
      <section className="py-5">
        <div className="container">
          <div
            className="rounded-4 p-4 p-md-5 text-white position-relative overflow-hidden"
            style={{
              background: "linear-gradient(120deg, #1b1814 0%, #3a2e1d 60%, #161412 100%)",
              border: "1px solid rgba(231, 211, 163, 0.35)",
            }}
          >
            <div className="row align-items-center g-4">
              <div className="col-lg-8">
                <div className="luxe-hero-kicker mb-2">
                  <Sparkles size={14} className="me-1" /> SEASONAL ATELIER PRIVILEGE
                </div>
                <h2 className="display-5 text-white mb-3">
                  Up to 15% Privilege on Certified Solitaires &amp; Bridal Suites
                </h2>
                <p className="text-light opacity-75 mb-0">
                  Complimentary velvet vault packaging, insured pan-India delivery, and lifetime
                  ultrasonic cleaning on every LUXE JEWELS acquisition.
                </p>
              </div>
              <div className="col-lg-4 text-lg-end">
                <Link to="/offers" className="btn-luxe-gold">
                  Explore Special Offers <ArrowRight size={16} />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. New Arrivals */}
      <section className="py-5">
        <div className="container py-2">
          <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
            <div>
              <div className="section-eyebrow mb-1">Fresh From The Atelier</div>
              <h2 className="section-title mb-0">New Arrivals</h2>
            </div>
            <Link to="/shop?sort=newest" className="btn-luxe-outline">
              Discover New Pieces <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className="text-center py-4 text-secondary">Loading new arrivals...</div>
          ) : loadError ? (
            <div className="text-center py-4 text-secondary">
              New arrivals are waiting for the backend connection.
            </div>
          ) : (
            <div className="row g-4">
              {newArrivals.map((product) => (
                <div className="col-sm-6 col-lg-3" key={product.id}>
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. Why Choose Luxe Jewels */}
      <section className="py-5 bg-white border-top border-bottom">
        <div className="container py-3">
          <div className="text-center mb-5">
            <div className="section-eyebrow mb-1">The Luxe Promise</div>
            <h2 className="section-title">Why Choose LUXE JEWELS</h2>
          </div>

          <div className="row g-4">
            {[
              {
                icon: Award,
                title: "Certified Purity",
                desc: "Every gold piece carries a BIS 916/750 hallmark and every diamond is IGI certified.",
              },
              {
                icon: Gem,
                title: "Master Craftsmanship",
                desc: "Hand-finished by third-generation karigars blending heritage detail with modern poise.",
              },
              {
                icon: Truck,
                title: "Insured Express Delivery",
                desc: "Tamper-evident, 100% transit-insured delivery complimentary on orders above ₹10,000.",
              },
              {
                icon: RefreshCcw,
                title: "15-Day Easy Returns",
                desc: "Hassle-free returns and lifetime exchange with transparent live gold-rate valuation.",
              },
              {
                icon: Lock,
                title: "Protected Shopping",
                desc: "Encrypted account protection, verified order tracking, and private concierge support.",
              },
            ].map((item) => (
              <div className="col-md-6 col-lg" key={item.title}>
                <div className="luxe-panel h-100 text-center p-4">
                  <div
                    className="mx-auto mb-3 rounded-circle d-flex align-items-center justify-content-center"
                    style={{
                      width: "52px",
                      height: "52px",
                      background: "var(--gold-soft)",
                      color: "var(--gold-dark)",
                    }}
                  >
                    <item.icon size={22} />
                  </div>
                  <h3 className="h5 mb-2">{item.title}</h3>
                  <p className="small text-secondary mb-0">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 7. Customer Testimonials */}
      <section className="py-5">
        <div className="container py-3">
          <div className="text-center mb-5">
            <div className="section-eyebrow mb-1">Client Stories</div>
            <h2 className="section-title">Cherished Across Generations</h2>
          </div>

          <div className="row g-4">
            {TESTIMONIALS.map((item) => (
              <div className="col-md-4" key={item.name}>
                <div className="luxe-panel h-100 d-flex flex-column justify-content-between">
                  <div>
                    <div className="d-flex gap-1 mb-3">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star key={n} size={15} fill="#c59b43" color="#c59b43" />
                      ))}
                    </div>
                    <p className="text-secondary mb-4">“{item.quote}”</p>
                  </div>
                  <div>
                    <div className="fw-bold">{item.name}</div>
                    <div className="small text-muted">
                      {item.city} · {item.piece}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Newsletter Subscription */}
      <section className="py-5 bg-white border-top">
        <div className="container py-2">
          <div className="luxe-panel mx-auto text-center p-4 p-md-5" style={{ maxWidth: "720px" }}>
            <div className="section-eyebrow mb-2">Private Circle</div>
            <h2 className="section-title mb-2">Join the LUXE JEWELS Preview List</h2>
            <p className="text-secondary mb-4">
              Receive early invitations to high-jewellery launches, bridal trunk shows, and seasonal
              atelier privileges.
            </p>
            <form
              onSubmit={handleNewsletter}
              className="d-flex flex-column flex-sm-row gap-2 mx-auto"
              style={{ maxWidth: "480px" }}
            >
              <input
                type="email"
                className="luxe-input"
                placeholder="Enter your email address"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                required
              />
              <button type="submit" disabled={subscribing} className="btn-luxe-dark text-nowrap">
                {subscribing ? "Joining..." : "Subscribe"}
              </button>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
}

export default HomePage;
