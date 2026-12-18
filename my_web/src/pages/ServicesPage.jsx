import { Link } from "react-router-dom";
import { Gift, PencilRuler, ShieldCheck, Sparkles, Truck } from "lucide-react";

function ServicesPage() {
  const services = [
    {
      icon: PencilRuler,
      title: "Bespoke Jewellery Customization",
      summary:
        "Collaborate with our master designers to craft custom engagement rings, engraved bands, or heirloom redesigns tailored to your sketch and budget.",
      highlights: ["3D CAD preview before crafting", "Choice of 18K/22K gold or platinum", "Complimentary inside-band engraving"],
    },
    {
      icon: Gift,
      title: "Signature Luxury Gift Packaging",
      summary:
        "Every LUXE JEWELS order arrives in an embossed champagne-velvet vault box, satin ribbon wrap, wax-sealed certificate, and personalized message card.",
      highlights: ["Handwritten calligraphy gift note", "Discreet outer shipping parcel", "Velvet travel pouch included"],
    },
    {
      icon: Truck,
      title: "Insured Delivery & Transit Protection",
      summary:
        "Your jewellery is 100% insured from our atelier vault until it is signed for at your doorstep via verified OTP handoff.",
      highlights: ["Free delivery on orders ₹10,000+", "Real-time order tracking in your account", "Pan-India metro express dispatch"],
    },
    {
      icon: Sparkles,
      title: "Jewellery Care & Cleaning Guidance",
      summary:
        "Keep your diamonds and pearls radiant for decades with simple at-home rituals and complimentary annual atelier servicing.",
      highlights: [
        "Store pearls separately in soft cloth away from perfume",
        "Clean gold gently with lukewarm mild soap and soft brush",
        "Annual complimentary prong inspection & ultrasonic polish",
      ],
    },
  ];

  return (
    <div className="container py-5">
      <div className="text-center mb-5">
        <div className="section-eyebrow mb-1">Maison Concierge</div>
        <h1 className="section-title mb-2">Bespoke Services &amp; Lifetime Care</h1>
        <p className="text-secondary mx-auto" style={{ maxWidth: "620px" }}>
          From custom bridal suites to heirloom maintenance, our atelier supports every piece
          long after unboxing.
        </p>
      </div>

      <div className="row g-4 mb-5">
        {services.map((svc) => (
          <div className="col-md-6" key={svc.title}>
            <div className="luxe-panel h-100 p-4 p-md-5">
              <div className="d-flex align-items-center gap-3 mb-3">
                <div
                  className="rounded-circle d-flex align-items-center justify-content-center flex-shrink-0"
                  style={{
                    width: "48px",
                    height: "48px",
                    background: "var(--gold-soft)",
                    color: "var(--gold-dark)",
                  }}
                >
                  <svc.icon size={22} />
                </div>
                <h2 className="h3 mb-0">{svc.title}</h2>
              </div>
              <p className="text-secondary mb-3">{svc.summary}</p>
              <ul className="list-unstyled d-flex flex-column gap-2 small mb-0">
                {svc.highlights.map((h) => (
                  <li key={h} className="d-flex align-items-center gap-2 text-dark">
                    <ShieldCheck size={15} style={{ color: "var(--gold-dark)" }} />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      <div className="luxe-panel text-center p-4 p-md-5">
        <h3 className="mb-2">Planning a Custom Piece or Bridal Consultation?</h3>
        <p className="text-secondary mb-4">
          Book a private virtual or in-boutique appointment with our gemologist team.
        </p>
        <Link to="/contact" className="btn-luxe-dark">
          Request Consultation
        </Link>
      </div>
    </div>
  );
}

export default ServicesPage;
