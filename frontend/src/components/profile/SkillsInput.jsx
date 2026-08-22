import { useState } from "react";

const SkillsInput = ({ skills, onChange }) => {
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  const addSkill = () => {
    const value = draft.trim();
    if (!value) return;
    if (skills.some((s) => s.toLowerCase() === value.toLowerCase())) {
      setError("That skill is already on your list");
      return;
    }
    onChange([...skills, value]);
    setDraft("");
    setError("");
  };

  const removeSkill = (skill) => {
    onChange(skills.filter((s) => s !== skill));
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addSkill();
    }
  };

  return (
    <div>
      <label className="form-label" htmlFor="profile-skill-input">
        Skills
      </label>
      <div className="d-flex gap-2 mb-2">
        <input
          id="profile-skill-input"
          type="text"
          className="form-control"
          placeholder="e.g. React, Python, SQL — press Enter to add"
          value={draft}
          onChange={(e) => {
            setDraft(e.target.value);
            if (error) setError("");
          }}
          onKeyDown={handleKeyDown}
        />
        <button type="button" className="btn btn-outline-secondary flex-shrink-0" onClick={addSkill}>
          <i className="bi bi-plus-lg me-1"></i>
          Add
        </button>
      </div>
      {error && <p className="text-danger small mb-2">{error}</p>}

      {skills.length === 0 ? (
        <p className="text-muted small mb-0">No skills added yet. Add a few to showcase your strengths.</p>
      ) : (
        <div className="d-flex flex-wrap gap-2">
          {skills.map((skill) => (
            <span className="chip chip-skill resume-tag" key={skill}>
              {skill}
              <button
                type="button"
                className="resume-tag-remove"
                aria-label={`Remove ${skill}`}
                onClick={() => removeSkill(skill)}
              >
                <i className="bi bi-x"></i>
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

export default SkillsInput;
