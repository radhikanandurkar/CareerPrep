import { useMemo, useState } from "react";
import AdminModal from "../AdminModal.jsx";
import TagsField from "../TagsField.jsx";
import { adminCreateInterviewQuestion, adminUpdateInterviewQuestion } from "../../../services/adminService.js";
import {
  emptyInterviewQuestion,
  fromApiInterviewQuestion,
  toApiInterviewQuestionPayload,
  validateInterviewQuestion,
  INTERVIEW_CATEGORIES,
  DIFFICULTIES,
} from "../../../utils/adminFormat.js";

const InterviewQuestionForm = ({ item, onClose, onSaved }) => {
  const isEdit = Boolean(item);
  const [draft, setDraft] = useState(() => (item ? fromApiInterviewQuestion(item) : emptyInterviewQuestion()));
  const [attemptedSave, setAttemptedSave] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const errors = useMemo(() => validateInterviewQuestion(draft), [draft]);
  const hasErrors = Object.keys(errors).length > 0;
  const showError = (key) => attemptedSave && errors[key];

  const update = (key, value) => setDraft((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAttemptedSave(true);
    setSubmitError("");
    if (hasErrors) return;

    setSaving(true);
    try {
      const payload = toApiInterviewQuestionPayload(draft);
      const saved = isEdit ? await adminUpdateInterviewQuestion(item._id, payload) : await adminCreateInterviewQuestion(payload);
      onSaved(saved, !isEdit);
    } catch (err) {
      setSubmitError(err.response?.data?.message || "Couldn't save this question. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminModal
      title={isEdit ? "Edit interview question" : "Add interview question"}
      onClose={onClose}
      size="sm"
      footer={
        <>
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" form="interview-question-form" className="btn btn-accent btn-sm" disabled={saving}>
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
      <form id="interview-question-form" onSubmit={handleSubmit} noValidate>
        {submitError && (
          <div className="alert alert-danger py-2 d-flex align-items-center gap-2 mb-3" role="alert">
            <i className="bi bi-exclamation-circle"></i>
            <span>{submitError}</span>
          </div>
        )}

        <div className="row g-3">
          <div className="col-12">
            <label className="form-label">
              Question <span className="text-accent">*</span>
            </label>
            <textarea
              className={`form-control ${showError("question") ? "is-invalid" : ""}`}
              rows={3}
              value={draft.question}
              onChange={(e) => update("question", e.target.value)}
            />
            {showError("question") && <div className="invalid-feedback">{errors.question}</div>}
          </div>

          <div className="col-md-6">
            <label className="form-label">Category</label>
            <select className="form-select" value={draft.category} onChange={(e) => update("category", e.target.value)}>
              {INTERVIEW_CATEGORIES.map((c) => (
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

          <div className="col-12">
            <TagsField
              label="Expected talking points"
              values={draft.expectedPoints}
              onChange={(v) => update("expectedPoints", v)}
              placeholder="e.g. Mentions a specific metric — press Enter to add"
              helpText="Interviewer-facing guidance on what a strong answer should cover."
            />
          </div>
        </div>
      </form>
    </AdminModal>
  );
};

export default InterviewQuestionForm;
