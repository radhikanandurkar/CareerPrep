import { validatePersonalInfo } from "../../utils/resumeFormat.js";

const FIELDS = [
  { key: "fullName", label: "Full Name", icon: "bi-person-fill", placeholder: "e.g. Priya Sharma", type: "text", required: true },
  { key: "email", label: "Email", icon: "bi-envelope-fill", placeholder: "you@example.com", type: "email", required: true },
  { key: "phone", label: "Phone", icon: "bi-telephone-fill", placeholder: "+91 98765 43210", type: "tel" },
  { key: "location", label: "Location", icon: "bi-geo-alt-fill", placeholder: "City, State", type: "text" },
  { key: "linkedin", label: "LinkedIn", icon: "bi-linkedin", placeholder: "https://linkedin.com/in/username", type: "url" },
  { key: "github", label: "GitHub", icon: "bi-github", placeholder: "https://github.com/username", type: "url" },
];

const PersonalInfoForm = ({ info, onChange }) => {
  const errors = validatePersonalInfo(info);
  const touched = (key) => info[key].trim().length > 0;

  const handleField = (key, value) => {
    onChange({ ...info, [key]: value });
  };

  return (
    <div className="row g-3">
      {FIELDS.map((field) => (
        <div className="col-md-6" key={field.key}>
          <label className="form-label" htmlFor={`resume-${field.key}`}>
            <i className={`bi ${field.icon} me-1`}></i>
            {field.label}
            {field.required && <span className="text-accent"> *</span>}
          </label>
          <input
            id={`resume-${field.key}`}
            type={field.type}
            className={`form-control ${touched(field.key) && errors[field.key] ? "is-invalid" : ""}`}
            placeholder={field.placeholder}
            value={info[field.key]}
            onChange={(e) => handleField(field.key, e.target.value)}
          />
          {touched(field.key) && errors[field.key] && <div className="invalid-feedback">{errors[field.key]}</div>}
        </div>
      ))}
    </div>
  );
};

export default PersonalInfoForm;
