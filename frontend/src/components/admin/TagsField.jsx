import { useState } from "react";

// A labeled "type + Enter to add" chip list. Used anywhere an admin form
// needs a plain array of strings (skills, tags, companies, branches,
// expected interview-answer points, problem constraints, etc.).
const TagsField = ({ label, values, onChange, placeholder = "Type and press Enter to add", helpText }) => {
  const [draft, setDraft] = useState("");

  const add = () => {
    const value = draft.trim();
    if (!value) return;
    if (values.some((v) => v.toLowerCase() === value.toLowerCase())) {
      setDraft("");
      return;
    }
    onChange([...values, value]);
    setDraft("");
  };

  const remove = (value) => onChange(values.filter((v) => v !== value));

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      add();
    }
  };

  return (
    <div>
      {label && <label className="form-label">{label}</label>}
      <div className="d-flex gap-2 mb-2">
        <input
          type="text"
          className="form-control"
          placeholder={placeholder}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button type="button" className="btn btn-outline-secondary flex-shrink-0" onClick={add}>
          <i className="bi bi-plus-lg"></i>
        </button>
      </div>
      {helpText && <p className="text-muted small mb-2">{helpText}</p>}
      {values.length > 0 && (
        <div className="d-flex flex-wrap gap-2">
          {values.map((value) => (
            <span className="chip chip-skill resume-tag" key={value}>
              {value}
              <button type="button" className="resume-tag-remove" aria-label={`Remove ${value}`} onClick={() => remove(value)}>
                <i className="bi bi-x"></i>
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default TagsField;
