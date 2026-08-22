import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext.jsx";
import { isValidEmail } from "../utils/validators.js";
import "../styles/auth.css";

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from?.pathname || "/dashboard";

  const [form, setForm] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validateField = (name, value) => {
    switch (name) {
      case "email":
        if (!value.trim()) return "Email is required";
        if (!isValidEmail(value)) return "Enter a valid email address";
        return "";
      case "password":
        if (!value) return "Password is required";
        return "";
      default:
        return "";
    }
  };

  const validateAll = () => {
    const nextErrors = {};
    Object.entries(form).forEach(([name, value]) => {
      const msg = validateField(name, value);
      if (msg) nextErrors[name] = msg;
    });
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
    }
    if (apiError) setApiError("");
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");

    if (!validateAll()) return;

    setSubmitting(true);
    try {
      await login({ email: form.email.trim().toLowerCase(), password: form.password });
      setSuccess(true);
      setTimeout(() => navigate(redirectTo, { replace: true }), 600);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        (err.request ? "Can't reach the CareerPrep server. Please try again." : "Unable to log in. Please try again.");
      setApiError(message);
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Editorial visual panel */}
      <div className="auth-visual">
        <div>
          <span className="eyebrow d-inline-block mb-4" style={{ color: "var(--cp-amber)" }}>
            Welcome back
          </span>
          <p className="auth-visual-quote">
            Every problem you've solved and every drive you've tracked is still right where you left it.
          </p>
        </div>
        <ul className="auth-visual-list">
          <li><i className="bi bi-check2-circle"></i> Pick up your aptitude &amp; coding tracks where you stopped</li>
          <li><i className="bi bi-check2-circle"></i> See upcoming drives and mock interview slots</li>
          <li><i className="bi bi-check2-circle"></i> Keep your resume and progress in sync</li>
        </ul>
        <span className="auth-visual-foot">College Placement Preparation Portal</span>
      </div>

      {/* Form panel */}
      <div className="auth-form-panel">
        <motion.div
          className="auth-form-wrap"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        >
          <span className="eyebrow">Log in</span>
          <h2 className="font-display fw-bold mb-1">Welcome back to CareerPrep</h2>
          <p className="text-muted mb-4">Log in to continue your placement prep.</p>

          {apiError && (
            <div className="alert alert-danger py-2 d-flex align-items-center gap-2" role="alert">
              <i className="bi bi-exclamation-circle"></i>
              <span>{apiError}</span>
            </div>
          )}
          {success && (
            <div className="alert alert-success py-2 d-flex align-items-center gap-2" role="status">
              <i className="bi bi-check-circle"></i>
              <span>Logged in successfully. Redirecting to your dashboard...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="mb-3">
              <label htmlFor="email" className="form-label">
                Email address
              </label>
              <input
                type="email"
                className={`form-control${errors.email ? " is-invalid" : ""}`}
                id="email"
                name="email"
                autoComplete="email"
                value={form.email}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={submitting || success}
              />
              {errors.email && <div className="invalid-feedback">{errors.email}</div>}
            </div>

            <div className="mb-2">
              <label htmlFor="password" className="form-label">
                Password
              </label>
              <div className="password-field">
                <input
                  type={showPassword ? "text" : "password"}
                  className={`form-control${errors.password ? " is-invalid" : ""}`}
                  id="password"
                  name="password"
                  autoComplete="current-password"
                  value={form.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  disabled={submitting || success}
                />
                <button
                  type="button"
                  className="password-toggle-btn"
                  onClick={() => setShowPassword((s) => !s)}
                  tabIndex={-1}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <i className={`bi ${showPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
                </button>
              </div>
              {errors.password && <div className="invalid-feedback d-block">{errors.password}</div>}
            </div>

            <button type="submit" className="btn btn-primary w-100 mt-3" disabled={submitting || success}>
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Logging in...
                </>
              ) : (
                "Log in"
              )}
            </button>
          </form>

          <p className="text-center text-muted mt-4 mb-0">
            Don't have an account? <Link to="/register">Create one</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
