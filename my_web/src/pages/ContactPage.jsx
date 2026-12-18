import { useState } from "react";
import { Clock, Mail, MapPin, Phone, Send } from "lucide-react";
import { useStore } from "../context/contexts";
import { apiFetch } from "../services/api";

function ContactPage() {
  const { notify } = useStore();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (form.name.trim().length < 2) {
      setErrorMsg("Please enter your full name.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }
    if (form.message.trim().length < 10) {
      setErrorMsg("Please write a message of at least 10 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const data = await apiFetch("/api/contact", {
        method: "POST",
        body: JSON.stringify(form),
      });
      setSuccessMsg(data.message);
      notify("Inquiry sent to LUXE JEWELS concierge.");
      setForm({ name: "", email: "", phone: "", subject: "", message: "" });
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="text-center mb-5">
        <div className="section-eyebrow mb-1">Concierge Desk</div>
        <h1 className="section-title mb-2">Contact LUXE JEWELS</h1>
        <p className="text-secondary mx-auto" style={{ maxWidth: "580px" }}>
          Questions about ring sizing, custom orders, or an existing shipment? Our specialists
          reply within 24 hours.
        </p>
      </div>

      <div className="row g-4">
        <div className="col-lg-5">
          <div className="luxe-panel h-100 p-4 p-md-5">
            <h2 className="h3 mb-4">Flagship Atelier</h2>
            <div className="d-flex flex-column gap-4">
              <div className="d-flex gap-3">
                <MapPin size={20} style={{ color: "var(--gold-dark)" }} className="flex-shrink-0 mt-1" />
                <div>
                  <div className="fw-semibold">Mumbai Boutique</div>
                  <div className="small text-secondary">
                    42 Heritage Square, Zaveri Bazaar, Mumbai, Maharashtra 400002
                  </div>
                </div>
              </div>

              <div className="d-flex gap-3">
                <Phone size={20} style={{ color: "var(--gold-dark)" }} className="flex-shrink-0 mt-1" />
                <div>
                  <div className="fw-semibold">Concierge Phone</div>
                  <div className="small text-secondary">+91 98200 11223</div>
                </div>
              </div>

              <div className="d-flex gap-3">
                <Mail size={20} style={{ color: "var(--gold-dark)" }} className="flex-shrink-0 mt-1" />
                <div>
                  <div className="fw-semibold">Email</div>
                  <div className="small text-secondary">concierge@luxejewels.in</div>
                </div>
              </div>

              <div className="d-flex gap-3">
                <Clock size={20} style={{ color: "var(--gold-dark)" }} className="flex-shrink-0 mt-1" />
                <div>
                  <div className="fw-semibold">Boutique Hours</div>
                  <div className="small text-secondary">Monday – Saturday: 10:30 AM – 8:00 PM IST</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="luxe-panel p-4 p-md-5">
            <h2 className="h3 mb-4">Send Us a Message</h2>

            {successMsg && <div className="alert alert-success rounded-3">{successMsg}</div>}
            {errorMsg && <div className="alert alert-danger rounded-3">{errorMsg}</div>}

            <form onSubmit={handleSubmit} className="row g-3">
              <div className="col-md-6">
                <label className="small fw-semibold mb-1 d-block">Full Name *</label>
                <input
                  type="text"
                  name="name"
                  className="luxe-input"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Priya Malhotra"
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="small fw-semibold mb-1 d-block">Email Address *</label>
                <input
                  type="email"
                  name="email"
                  className="luxe-input"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="priya@example.com"
                  required
                />
              </div>
              <div className="col-md-6">
                <label className="small fw-semibold mb-1 d-block">Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  className="luxe-input"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="+91 98XXX XXXXX"
                />
              </div>
              <div className="col-md-6">
                <label className="small fw-semibold mb-1 d-block">Subject *</label>
                <input
                  type="text"
                  name="subject"
                  className="luxe-input"
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="Custom ring consultation"
                  required
                />
              </div>
              <div className="col-12">
                <label className="small fw-semibold mb-1 d-block">Message *</label>
                <textarea
                  name="message"
                  rows={4}
                  className="luxe-input"
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Tell us how our jewellery specialists can assist you..."
                  required
                />
              </div>
              <div className="col-12">
                <button type="submit" disabled={submitting} className="btn-luxe-dark">
                  <Send size={16} />
                  {submitting ? "Sending Inquiry..." : "Send Inquiry"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ContactPage;
