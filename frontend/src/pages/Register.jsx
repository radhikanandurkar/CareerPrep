import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext.jsx";
import { isValidEmail, getPasswordStrength, passwordStrengthLabel } from "../utils/validators.js";
import "../styles/auth.css";

const BRANCH_OPTIONS = [
  "Computer Science & Engineering",
  "Information Technology",
  "Electronics & Communication",
  "Electrical & Electronics",
  "Mechanical Engineering",
  "Civil Engineering",
  "Other",
];

const currentYear = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: 7 }, (_, i) => currentYear + i);

const initialForm = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
  collegeName: "",
  branch: "",
  graduationYear: "",
};

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const validateField = (name, value, currentForm = form) => {
    switch (name) {
      case "name":
        if (!value.trim()) return "Full name is required";
        if (value.trim().length < 2) return "Full name must be at least 2 characters";
        return "";
      case "email":
        if (!value.trim()) return "Email is required";
        if (!isValidEmail(value)) return "Enter a valid email address";
        return "";
      case "password":
        if (!value) return "Password is required";
        if (value.length < 6) return "Password must be at least 6 characters";
        if (!/[A-Za-z]/.test(value) || !/[0-9]/.test(value)) {
          return "Password needs at least one letter and one number";
        }
        return "";
      case "confirmPassword":
        if (!value) return "Please confirm your password";
        if (value !== currentForm.password) return "Passwords do not match";
        return "";
      case "collegeName":
        if (!value.trim()) return "College name is required";
        if (value.trim().length < 2) return "Enter a valid college name";
        return "";
      case "branch":
        if (!value) return "Select your branch";
        return "";
      case "graduationYear":
        if (!value) return "Select your graduation year";
        return "";
      default:
        return "";
    }
  };

  const validateAll = () => {
    const nextErrors = {};
    Object.keys(form).forEach((name) => {
      const msg = validateField(name, form[name], form);
      if (msg) nextErrors[name] = msg;
    });
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    const nextForm = { ...form, [name]: value };
    setForm(nextForm);

    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: validateField(name, value, nextForm) }));
    }
    // Re-check confirmPassword whenever password changes so the "match" state stays accurate
    if (name === "password" && (errors.confirmPassword || nextForm.confirmPassword)) {
      setErrors((prev) => ({
        ...prev,
        confirmPassword: validateField("confirmPassword", nextForm.confirmPassword, nextForm),
      }));
    }
    if (apiError) setApiError("");
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value, form) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");

    if (!validateAll()) return;

    setSubmitting(true);
    try {
      const { confirmPassword, ...payload } = form;
      await register({
        ...payload,
        name: payload.name.trim(),
        email: payload.email.trim().toLowerCase(),
        collegeName: payload.collegeName.trim(),
        graduationYear: Number(payload.graduationYear),
      });
      setSuccess(true);
      setTimeout(() => navigate("/dashboard", { replace: true }), 700);
    } catch (err) {
      const message =
        err.response?.data?.message ||
        (err.request ? "Can't reach the CareerPrep server. Please try again." : "Unable to create account. Please try again.");
      setApiError(message);
      setSubmitting(false);
    }
  };

  const strengthScore = getPasswordStrength(form.password);
  const strength = passwordStrengthLabel(strengthScore);
  const disabled = submitting || success;

  return (
    <div className="auth-page">
      {/* Editorial visual panel */}
      <div className="auth-visual">
        <div>
          <span className="eyebrow d-inline-block mb-4" style={{ color: "var(--cp-amber)" }}>
            Get started
          </span>
          <p className="auth-visual-quote">
            One account, one running record of every drive, every mock interview, every problem solved.
          </p>
        </div>
        <ul className="auth-visual-list">
          <li><i className="bi bi-check2-circle"></i> Structured aptitude &amp; coding tracks</li>
          <li><i className="bi bi-check2-circle"></i> Drive timelines built for your college</li>
          <li><i className="bi bi-check2-circle"></i> Free to create, no credit card needed</li>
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
          <span className="eyebrow">Create account</span>
          <h2 className="font-display fw-bold mb-1">Create your CareerPrep account</h2>
          <p className="text-muted mb-4">Set up your profile to start your placement prep.</p>

          {apiError && (
            <div className="alert alert-danger py-2 d-flex align-items-center gap-2" role="alert">
              <i className="bi bi-exclamation-circle"></i>
              <span>{apiError}</span>
            </div>
          )}
          {success && (
            <div className="alert alert-success py-2 d-flex align-items-center gap-2" role="status">
              <i className="bi bi-check-circle"></i>
              <span>Account created successfully. Redirecting to your dashboard...</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div className="row">
              <div className="col-md-6 mb-3">
                <label htmlFor="name" className="form-label">
                  Full name
                </label>
                <input
                  type="text"
                  className={`form-control${errors.name ? " is-invalid" : ""}`}
                  id="name"
                  name="name"
                  autoComplete="name"
                  value={form.name}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  disabled={disabled}
                />
                {errors.name && <div className="invalid-feedback">{errors.name}</div>}
              </div>
              <div className="col-md-6 mb-3">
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
                  disabled={disabled}
                />
                {errors.email && <div className="invalid-feedback">{errors.email}</div>}
              </div>
            </div>

            <div className="row">
              <div className="col-md-6 mb-1">
                <label htmlFor="password" className="form-label">
                  Password
                </label>
                <div className="password-field">
                  <input
                    type={showPassword ? "text" : "password"}
                    className={`form-control${errors.password ? " is-invalid" : ""}`}
                    id="password"
                    name="password"
                    autoComplete="new-password"
                    value={form.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    disabled={disabled}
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
                {errors.password ? (
                  <div className="invalid-feedback d-block">{errors.password}</div>
                ) : (
                  form.password && (
                    <>
                      <div className="pw-strength">
                        {[0, 1, 2, 3].map((i) => (
                          <span
                            key={i}
                            className={`pw-strength-bar${i < strengthScore ? ` ${strength.className}` : ""}`}
                          ></span>
                        ))}
                      </div>
                      <span className="pw-strength-label">{strength.label} password</span>
                    </>
                  )
                )}
              </div>
              <div className="col-md-6 mb-3">
                <label htmlFor="confirmPassword" className="form-label">
                  Confirm password
                </label>
                <div className="password-field">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    className={`form-control${errors.confirmPassword ? " is-invalid" : ""}`}
                    id="confirmPassword"
                    name="confirmPassword"
                    autoComplete="new-password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    disabled={disabled}
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowConfirmPassword((s) => !s)}
                    tabIndex={-1}
                    aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                  >
                    <i className={`bi ${showConfirmPassword ? "bi-eye-slash" : "bi-eye"}`}></i>
                  </button>
                </div>
                {errors.confirmPassword && <div className="invalid-feedback d-block">{errors.confirmPassword}</div>}
              </div>
            </div>

            <div className="mb-3 mt-2">
              <label htmlFor="collegeName" className="form-label">
                College
              </label>
              <input
                type="text"
                className={`form-control${errors.collegeName ? " is-invalid" : ""}`}
                id="collegeName"
                name="collegeName"
                autoComplete="organization"
                placeholder="e.g. Indian Institute of Technology, Bombay"
                value={form.collegeName}
                onChange={handleChange}
                onBlur={handleBlur}
                disabled={disabled}
              />
              {errors.collegeName && <div className="invalid-feedback">{errors.collegeName}</div>}
            </div>

            <div className="row">
              <div className="col-md-7 mb-3">
                <label htmlFor="branch" className="form-label">
                  Branch
                </label>
                <select
                  className={`form-select${errors.branch ? " is-invalid" : ""}`}
                  id="branch"
                  name="branch"
                  value={form.branch}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  disabled={disabled}
                >
                  <option value="" disabled>
                    Select your branch
                  </option>
                  {BRANCH_OPTIONS.map((b) => (
                    <option value={b} key={b}>
                      {b}
                    </option>
                  ))}
                </select>
                {errors.branch && <div className="invalid-feedback d-block">{errors.branch}</div>}
              </div>
              <div className="col-md-5 mb-3">
                <label htmlFor="graduationYear" className="form-label">
                  Year
                </label>
                <select
                  className={`form-select${errors.graduationYear ? " is-invalid" : ""}`}
                  id="graduationYear"
                  name="graduationYear"
                  value={form.graduationYear}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  disabled={disabled}
                >
                  <option value="" disabled>
                    Graduation year
                  </option>
                  {YEAR_OPTIONS.map((y) => (
                    <option value={y} key={y}>
                      {y}
                    </option>
                  ))}
                </select>
                {errors.graduationYear && <div className="invalid-feedback d-block">{errors.graduationYear}</div>}
              </div>
            </div>

            <button type="submit" className="btn btn-primary w-100 mt-2" disabled={disabled}>
              {submitting ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                  Creating account...
                </>
              ) : (
                "Create account"
              )}
            </button>
          </form>

          <p className="text-center text-muted mt-4 mb-0">
            Already have an account? <Link to="/login">Log in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;
