import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Diamond, Lock, Mail, Phone, User } from "lucide-react";
import { useAuth, useStore } from "../context/contexts";

function Login() {
  const { login, register } = useAuth();
  const { notify } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || "/";

  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    if (mode === "register") {
      if (form.name.trim().length < 2) {
        setError("Please enter your full name (at least 2 characters).");
        return;
      }
      if (form.password.length < 6) {
        setError("Password must be at least 6 characters long.");
        return;
      }
      if (form.password !== form.confirmPassword) {
        setError("Passwords do not match.");
        return;
      }
    }

    setSubmitting(true);
    try {
      let user;
      if (mode === "login") {
        user = await login(form.email.trim(), form.password);
        notify(`Welcome back, ${user.name}!`);
      } else {
        user = await register({
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          phone: form.phone.trim(),
        });
        notify(`Welcome to LUXE JEWELS, ${user.name}!`);
      }
      navigate(user.role === "admin" && redirectTo === "/" ? "/admin" : redirectTo, {
        replace: true,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (email, password) => {
    setMode("login");
    setError("");
    setForm((prev) => ({ ...prev, email, password }));
  };

  return (
    <div className="container py-5">
      <div className="luxe-panel mx-auto p-4 p-md-5" style={{ maxWidth: "490px" }}>
        <div className="text-center mb-4">
          <Diamond size={26} style={{ color: "var(--gold-dark)" }} className="mb-2" />
          <h1 className="h2 mb-1">
            {mode === "login" ? "Sign In to LUXE JEWELS" : "Create Your Account"}
          </h1>
          <p className="small text-secondary mb-0">
            {mode === "login"
              ? "Access your saved wishlist, shopping bag, and order history."
              : "Join LUXE JEWELS for insured checkout and lifetime care."}
          </p>
        </div>

        <div className="btn-group w-100 mb-4 p-1 rounded-pill border bg-light">
          <button
            type="button"
            className={`btn btn-sm rounded-pill py-2 ${
              mode === "login" ? "btn-dark fw-semibold" : "btn-light"
            }`}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`btn btn-sm rounded-pill py-2 ${
              mode === "register" ? "btn-dark fw-semibold" : "btn-light"
            }`}
            onClick={() => {
              setMode("register");
              setError("");
            }}
          >
            Register
          </button>
        </div>

        {error && (
          <div className="alert alert-danger rounded-3 small py-2" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="d-flex flex-column gap-3">
          {mode === "register" && (
            <>
              <div>
                <label className="small fw-semibold mb-1 d-block">Full Name *</label>
                <div className="input-group">
                  <span className="input-group-text bg-white">
                    <User size={16} />
                  </span>
                  <input
                    type="text"
                    name="name"
                    className="form-control"
                    placeholder="Priya Malhotra"
                    value={form.name}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <div>
                <label className="small fw-semibold mb-1 d-block">Phone Number</label>
                <div className="input-group">
                  <span className="input-group-text bg-white">
                    <Phone size={16} />
                  </span>
                  <input
                    type="tel"
                    name="phone"
                    className="form-control"
                    placeholder="+91 98XXX XXXXX"
                    value={form.phone}
                    onChange={handleChange}
                  />
                </div>
              </div>
            </>
          )}

          <div>
            <label className="small fw-semibold mb-1 d-block">Email Address *</label>
            <div className="input-group">
              <span className="input-group-text bg-white">
                <Mail size={16} />
              </span>
              <input
                type="email"
                name="email"
                className="form-control"
                placeholder="you@example.com"
                value={form.email}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div>
            <label className="small fw-semibold mb-1 d-block">Password *</label>
            <div className="input-group">
              <span className="input-group-text bg-white">
                <Lock size={16} />
              </span>
              <input
                type="password"
                name="password"
                className="form-control"
                placeholder="Minimum 6 characters"
                value={form.password}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          {mode === "register" && (
            <div>
              <label className="small fw-semibold mb-1 d-block">Confirm Password *</label>
              <div className="input-group">
                <span className="input-group-text bg-white">
                  <Lock size={16} />
                </span>
                <input
                  type="password"
                  name="confirmPassword"
                  className="form-control"
                  placeholder="Re-enter password"
                  value={form.confirmPassword}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>
          )}

          <button type="submit" disabled={submitting} className="btn-luxe-dark w-100 mt-2">
            {submitting
              ? "Please wait..."
              : mode === "login"
              ? "Sign In"
              : "Create Account"}
          </button>
        </form>

        <div className="mt-4 pt-3 border-top">
          <div className="small text-muted mb-2 text-center">Quick Demo Accounts</div>
          <div className="d-flex flex-wrap gap-2 justify-content-center">
            <button
              type="button"
              onClick={() => fillDemo("priya@luxejewels.in", "Luxe@1234")}
              className="btn btn-sm btn-outline-secondary rounded-pill"
            >
              Demo Customer
            </button>
            <button
              type="button"
              onClick={() => fillDemo("admin@luxejewels.in", "Admin@1234")}
              className="btn btn-sm btn-outline-dark rounded-pill"
            >
              Demo Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;
