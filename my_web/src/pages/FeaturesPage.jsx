import { Link } from "react-router-dom";
import { Award, Headphones, Lock, RefreshCcw, ShieldCheck, Truck } from "lucide-react";

function FeaturesPage() {
  const features = [
    {
      icon: Lock,
      title: "Secure Shopping",
      detail:
        "Password-hashed accounts with JWT session protection, private order history, and verified checkout validation.",
    },
    {
      icon: Award,
      title: "Premium Certified Quality",
      detail:
        "100% BIS 916 / 750 hallmarked gold and IGI-certified diamonds accompanied by official authenticity cards.",
    },
    {
      icon: RefreshCcw,
      title: "15-Day Easy Returns",
      detail:
        "Peace-of-mind insured pickup within 15 days on unworn pieces with original certificate and tamper-seal intact.",
    },
    {
      icon: Truck,
      title: "Fast Insured Delivery",
      detail:
        "Armoured, tamper-evident courier delivery across India—complimentary on all orders over ₹10,000.",
    },
    {
      icon: Headphones,
      title: "Dedicated Concierge Support",
      detail:
        "Speak directly with certified gemologists for ring sizing, bridal styling, and bespoke consultations.",
    },
    {
      icon: ShieldCheck,
      title: "Lifetime Care & Buyback",
      detail:
        "Complimentary cleaning and transparent lifetime exchange at prevailing gold and diamond values.",
    },
  ];

  return (
    <div className="container py-5">
      <div className="text-center mb-5">
        <div className="section-eyebrow mb-1">Built on Trust</div>
        <h1 className="section-title mb-2">The LUXE JEWELS Standard</h1>
        <p className="text-secondary mx-auto" style={{ maxWidth: "600px" }}>
          Every detail of your shopping experience is engineered for confidence, security, and
          effortless luxury.
        </p>
      </div>

      <div className="row g-4 mb-5">
        {features.map((f) => (
          <div className="col-md-6 col-lg-4" key={f.title}>
            <div className="luxe-panel h-100 p-4">
              <div
                className="mb-3 rounded-circle d-inline-flex align-items-center justify-content-center"
                style={{
                  width: "48px",
                  height: "48px",
                  background: "var(--gold-soft)",
                  color: "var(--gold-dark)",
                }}
              >
                <f.icon size={22} />
              </div>
              <h3 className="h4 mb-2">{f.title}</h3>
              <p className="text-secondary small mb-0">{f.detail}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="text-center">
        <Link to="/shop" className="btn-luxe-dark">
          Browse Certified Jewellery
        </Link>
      </div>
    </div>
  );
}

export default FeaturesPage;
