import { useMemo, useState } from "react";
import AdminModal from "../AdminModal.jsx";
import TagsField from "../TagsField.jsx";
import { adminCreateAptitudeQuestion, adminUpdateAptitudeQuestion } from "../../../services/adminService.js";
import {
  emptyAptitudeQuestion,
  fromApiAptitudeQuestion,
  toApiAptitudeQuestionPayload,
  validateAptitudeQuestion,
  APTITUDE_CATEGORIES,
  DIFFICULTIES,
} from "../../../utils/adminFormat.js";

const AptitudeQuestionForm = ({ item, onClose, onSaved }) => {
  const isEdit = Boolean(item);
  const [draft, setDraft] = useState(() => (item ? fromApiAptitudeQuestion(item) : emptyAptitudeQuestion()));
  const [attemptedSave, setAttemptedSave] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const errors = useMemo(() => validateAptitudeQuestion(draft), [draft]);
  const hasErrors = Object.keys(errors).length > 0;
  const showError = (key) => attemptedSave && errors[key];

  const update = (key, value) => setDraft((prev) => ({ ...prev, [key]: value }));
  const updateOption = (index, text) =>
    setDraft((prev) => ({ ...prev, options: prev.options.map((o, i) => (i === index ? { ...o, text } : o)) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAttemptedSave(true);
    setSubmitError("");
    if (hasErrors) return;

    setSaving(true);
    try {
      const payload = toApiAptitudeQuestionPayload(draft);
      const saved = isEdit ? await adminUpdateAptitudeQuestion(item._id, payload) : await adminCreateAptitudeQuestion(payload);
      onSaved(saved, !isEdit);
    } catch (err) {
      setSubmitError(err.response?.data?.message || "Couldn't save this question. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminModal
      title={isEdit ? "Edit aptitude question" : "Add aptitude question"}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" form="aptitude-question-form" className="btn btn-accent btn-sm" disabled={saving}>
            {saving ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Saving...
              </>
            ) : (
              "Save question"
            )}
          </button>
        </>
      }
    >
      <form id="aptitude-question-form" onSubmit={handleSubmit} noValidate>
        {submitError && (
          <div className="alert alert-danger py-2 d-flex align-items-center gap-2 mb-3" role="alert">
            <i className="bi bi-exclamation-circle"></i>
            <span>{submitError}</span>
          </div>
        )}

        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">Category</label>
            <select className="form-select" value={draft.category} onChange={(e) => update("category", e.target.value)}>
              {APTITUDE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-6">
            <label className="form-label">Difficulty</label>
            <select className="form-select" value={draft.difficulty} onChange={(e) => update("difficulty", e.target.value)}>
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          {draft.category === "Data Interpretation" && (
            <div className="col-12">
              <label className="form-label">Passage / shared data</label>
              <textarea className="form-control" rows={3} value={draft.passage} onChange={(e) => update("passage", e.target.value)} />
            </div>
          )}

          <div className="col-12">
            <label className="form-label">
              Question text <span className="text-accent">*</span>
            </label>
            <textarea
              className={`form-control ${showError("questionText") ? "is-invalid" : ""}`}
              rows={2}
              value={draft.questionText}
              onChange={(e) => update("questionText", e.target.value)}
            />
            {showError("questionText") && <div className="invalid-feedback">{errors.questionText}</div>}
          </div>

          {draft.options.map((option, i) => (
            <div className="col-md-6" key={option.label}>
              <label className="form-label">
                Option {option.label} <span className="text-accent">*</span>
              </label>
              <input
                className={`form-control ${showError(`option${i}`) ? "is-invalid" : ""}`}
                value={option.text}
                onChange={(e) => updateOption(i, e.target.value)}
              />
              {showError(`option${i}`) && <div className="invalid-feedback">{errors[`option${i}`]}</div>}
            </div>
          ))}

          <div className="col-md-4">
            <label className="form-label">
              Correct option <span className="text-accent">*</span>
            </label>
            <select
              className={`form-select ${showError("correctOption") ? "is-invalid" : ""}`}
              value={draft.correctOption}
              onChange={(e) => update("correctOption", e.target.value)}
            >
              {["A", "B", "C", "D"].map((label) => (
                <option key={label} value={label}>
                  {label}
                </option>
              ))}
            </select>
            {showError("correctOption") && <div className="invalid-feedback d-block">{errors.correctOption}</div>}
          </div>

          <div className="col-md-4">
            <label className="form-label">
              Marks <span className="text-accent">*</span>
            </label>
            <input
              type="number"
              min="1"
              className={`form-control ${showError("marks") ? "is-invalid" : ""}`}
              value={draft.marks}
              onChange={(e) => update("marks", e.target.value)}
            />
            {showError("marks") && <div className="invalid-feedback">{errors.marks}</div>}
          </div>

          <div className="col-md-4">
            <label className="form-label">Status</label>
            <select
              className="form-select"
              value={draft.isActive ? "active" : "inactive"}
              onChange={(e) => update("isActive", e.target.value === "active")}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="col-12">
            <label className="form-label">Explanation</label>
            <textarea className="form-control" rows={2} value={draft.explanation} onChange={(e) => update("explanation", e.target.value)} />
          </div>

          <div className="col-12">
            <TagsField label="Tags" values={draft.tags} onChange={(v) => update("tags", v)} placeholder="e.g. percentages — press Enter to add" />
          </div>
        </div>
      </form>
    </AdminModal>
  );
};

export default AptitudeQuestionForm;
