import { Link } from "react-router-dom";
import { Award, Gem, HeartHandshake, Sparkles } from "lucide-react";
import JewelImage from "../Component/JewelImage";

function AboutPage() {
  return (
    <div>
      <section className="luxe-hero py-5">
        <div className="container py-4">
          <div className="row align-items-center g-5">
            <div className="col-lg-6">
              <div className="luxe-hero-kicker mb-2">OUR HERITAGE &amp; ATELIER</div>
              <h1 className="luxe-hero-title mb-3">Crafted for Eternity</h1>
              <p className="text-light opacity-75 lead mb-4">
                Founded in Mumbai’s historic Zaveri Bazaar, LUXE JEWELS unites generational Indian
                goldsmith mastery with clean contemporary silhouettes.
              </p>
              <Link to="/shop" className="btn-luxe-gold">
                Explore Our Creations
              </Link>
            </div>
            <div className="col-lg-6">
              <div className="luxe-hero-image-wrap">
                <JewelImage
                  src="/images/products/riviera-diamond-tennis-bracelet.jpg"
                  alt="LUXE JEWELS fine diamond craftsmanship"
                  lazy={false}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container py-5">
        <div className="row g-4 mb-5">
          <div className="col-md-6">
            <div className="luxe-panel h-100 p-4 p-md-5">
              <div className="section-eyebrow mb-2">Our Mission</div>
              <h2 className="mb-3">Honest Luxury, Certified Purity</h2>
              <p className="text-secondary mb-0">
                To make heirloom-grade fine jewellery accessible through transparent pricing,
                ethically sourced conflict-free diamonds, and BIS hallmarked gold—backed by
                lifelong service and care.
              </p>
            </div>
          </div>
          <div className="col-md-6">
            <div className="luxe-panel h-100 p-4 p-md-5">
              <div className="section-eyebrow mb-2">Our Vision</div>
              <h2 className="mb-3">Modern Heirlooms for Every Story</h2>
              <p className="text-secondary mb-0">
                To be India’s most trusted modern jewellery maison, celebrating milestones big and
                small with pieces designed to be worn today and treasured across generations.
              </p>
            </div>
          </div>
        </div>

        <div className="text-center mb-4">
          <div className="section-eyebrow mb-1">Our Craftsmanship</div>
          <h2 className="section-title">Why Discerning Clients Choose LUXE JEWELS</h2>
        </div>

        <div className="row g-4">
          {[
            {
              icon: Gem,
              title: "Hand-Selected Stones",
              desc: "Fewer than 2% of natural diamonds meet our VVS-VS clarity and symmetry benchmarks.",
            },
            {
              icon: Award,
              title: "BIS & IGI Verified",
              desc: "Every ornament ships with independent assay hallmarking and gemstone grading reports.",
            },
            {
              icon: Sparkles,
              title: "Master Karigar Finishing",
              desc: "Each setting is hand-polished and inspected under 10x magnification before boxing.",
            },
            {
              icon: HeartHandshake,
              title: "Lifetime Partnership",
              desc: "Complimentary annual ultrasonic cleaning, prong checks, and transparent exchange.",
            },
          ].map((item) => (
            <div className="col-sm-6 col-lg-3" key={item.title}>
              <div className="luxe-panel h-100 p-4">
                <item.icon size={24} style={{ color: "var(--gold-dark)" }} className="mb-3" />
                <h3 className="h5 mb-2">{item.title}</h3>
                <p className="small text-secondary mb-0">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default AboutPage;
