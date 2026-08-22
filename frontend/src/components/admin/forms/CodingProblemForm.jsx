import { useMemo, useState } from "react";
import AdminModal from "../AdminModal.jsx";
import TagsField from "../TagsField.jsx";
import { adminCreateCodingProblem, adminUpdateCodingProblem } from "../../../services/adminService.js";
import {
  emptyCodingProblem,
  fromApiCodingProblem,
  toApiCodingProblemPayload,
  validateCodingProblem,
  CODING_CATEGORIES,
  DIFFICULTIES,
} from "../../../utils/adminFormat.js";

const CodingProblemForm = ({ item, onClose, onSaved }) => {
  const isEdit = Boolean(item);
  const [draft, setDraft] = useState(() => (item ? fromApiCodingProblem(item) : emptyCodingProblem()));
  const [attemptedSave, setAttemptedSave] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const errors = useMemo(() => validateCodingProblem(draft), [draft]);
  const hasErrors = Object.keys(errors).length > 0;
  const showError = (key) => attemptedSave && errors[key];

  const update = (key, value) => setDraft((prev) => ({ ...prev, [key]: value }));
  const updateSolution = (key, value) => setDraft((prev) => ({ ...prev, solution: { ...prev.solution, [key]: value } }));

  const updateExample = (index, key, value) =>
    setDraft((prev) => ({ ...prev, examples: prev.examples.map((ex, i) => (i === index ? { ...ex, [key]: value } : ex)) }));
  const addExample = () => setDraft((prev) => ({ ...prev, examples: [...prev.examples, { input: "", output: "", explanation: "" }] }));
  const removeExample = (index) => setDraft((prev) => ({ ...prev, examples: prev.examples.filter((_, i) => i !== index) }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAttemptedSave(true);
    setSubmitError("");
    if (hasErrors) return;

    setSaving(true);
    try {
      const payload = toApiCodingProblemPayload(draft);
      const saved = isEdit ? await adminUpdateCodingProblem(item._id, payload) : await adminCreateCodingProblem(payload);
      onSaved(saved, !isEdit);
    } catch (err) {
      setSubmitError(err.response?.data?.message || "Couldn't save this problem. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminModal
      title={isEdit ? "Edit coding problem" : "Add coding problem"}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" form="coding-problem-form" className="btn btn-accent btn-sm" disabled={saving}>
            {saving ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Saving...
              </>
            ) : (
              "Save problem"
            )}
          </button>
        </>
      }
    >
      <form id="coding-problem-form" onSubmit={handleSubmit} noValidate>
        {submitError && (
          <div className="alert alert-danger py-2 d-flex align-items-center gap-2 mb-3" role="alert">
            <i className="bi bi-exclamation-circle"></i>
            <span>{submitError}</span>
          </div>
        )}

        <div className="row g-3">
          <div className="col-12">
            <label className="form-label">
              Title <span className="text-accent">*</span>
            </label>
            <input
              className={`form-control ${showError("title") ? "is-invalid" : ""}`}
              value={draft.title}
              onChange={(e) => update("title", e.target.value)}
            />
            {showError("title") && <div className="invalid-feedback">{errors.title}</div>}
          </div>

          <div className="col-12">
            <label className="form-label">
              Short card description <span className="text-accent">*</span>
            </label>
            <textarea
              className={`form-control ${showError("description") ? "is-invalid" : ""}`}
              rows={2}
              value={draft.description}
              onChange={(e) => update("description", e.target.value)}
            />
            {showError("description") && <div className="invalid-feedback">{errors.description}</div>}
          </div>

          <div className="col-12">
            <label className="form-label">
              Full problem statement <span className="text-accent">*</span>
            </label>
            <textarea
              className={`form-control ${showError("statement") ? "is-invalid" : ""}`}
              rows={4}
              value={draft.statement}
              onChange={(e) => update("statement", e.target.value)}
            />
            {showError("statement") && <div className="invalid-feedback">{errors.statement}</div>}
          </div>

          <div className="col-md-4">
            <label className="form-label">Category</label>
            <select className="form-select" value={draft.category} onChange={(e) => update("category", e.target.value)}>
              {CODING_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-4">
            <label className="form-label">Difficulty</label>
            <select className="form-select" value={draft.difficulty} onChange={(e) => update("difficulty", e.target.value)}>
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-4">
            <label className="form-label">
              Estimated time (min) <span className="text-accent">*</span>
            </label>
            <input
              type="number"
              min="1"
              className={`form-control ${showError("estimatedMinutes") ? "is-invalid" : ""}`}
              value={draft.estimatedMinutes}
              onChange={(e) => update("estimatedMinutes", e.target.value)}
            />
            {showError("estimatedMinutes") && <div className="invalid-feedback">{errors.estimatedMinutes}</div>}
          </div>

          <div className="col-md-4">
            <label className="form-label">
              Acceptance rate (%) <span className="text-accent">*</span>
            </label>
            <input
              type="number"
              min="0"
              max="100"
              className={`form-control ${showError("acceptanceRate") ? "is-invalid" : ""}`}
              value={draft.acceptanceRate}
              onChange={(e) => update("acceptanceRate", e.target.value)}
            />
            {showError("acceptanceRate") && <div className="invalid-feedback">{errors.acceptanceRate}</div>}
          </div>

          <div className="col-12">
            <TagsField label="Tags" values={draft.tags} onChange={(v) => update("tags", v)} placeholder="e.g. two-pointers — press Enter to add" />
          </div>

          <div className="col-12">
            <TagsField
              label="Asked by companies"
              values={draft.companies}
              onChange={(v) => update("companies", v)}
              placeholder="e.g. Amazon — press Enter to add"
            />
          </div>

          <div className="col-12">
            <TagsField
              label="Constraints"
              values={draft.constraints}
              onChange={(v) => update("constraints", v)}
              placeholder="e.g. 1 <= n <= 10^5 — press Enter to add"
            />
          </div>

          <div className="col-12">
            <div className="d-flex align-items-center justify-content-between mb-2">
              <label className="form-label mb-0">
                Examples <span className="text-accent">*</span>
              </label>
              <button type="button" className="btn btn-outline-secondary btn-sm" onClick={addExample}>
                <i className="bi bi-plus-lg me-1"></i>
                Add example
              </button>
            </div>
            {showError("examples") && <div className="text-danger small mb-2">{errors.examples}</div>}

            {draft.examples.map((example, i) => (
              <div className="admin-subrow" key={i}>
                {draft.examples.length > 1 && (
                  <button
                    type="button"
                    className="icon-btn admin-subrow-remove"
                    aria-label="Remove example"
                    onClick={() => removeExample(i)}
                  >
                    <i className="bi bi-x-lg"></i>
                  </button>
                )}
                <div className="row g-2">
                  <div className="col-md-4">
                    <label className="form-label small">Input</label>
                    <textarea className="form-control" rows={2} value={example.input} onChange={(e) => updateExample(i, "input", e.target.value)} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small">Output</label>
                    <textarea className="form-control" rows={2} value={example.output} onChange={(e) => updateExample(i, "output", e.target.value)} />
                  </div>
                  <div className="col-md-4">
                    <label className="form-label small">Explanation</label>
                    <textarea
                      className="form-control"
                      rows={2}
                      value={example.explanation}
                      onChange={(e) => updateExample(i, "explanation", e.target.value)}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="col-12">
            <label className="form-label mb-2">Editorial solution (optional)</label>
            <div className="admin-subrow mb-0">
              <div className="row g-2">
                <div className="col-12">
                  <label className="form-label small">Approach</label>
                  <textarea
                    className="form-control"
                    rows={2}
                    value={draft.solution.approach}
                    onChange={(e) => updateSolution("approach", e.target.value)}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small">Time complexity</label>
                  <input
                    className="form-control"
                    placeholder="e.g. O(n)"
                    value={draft.solution.timeComplexity}
                    onChange={(e) => updateSolution("timeComplexity", e.target.value)}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small">Space complexity</label>
                  <input
                    className="form-control"
                    placeholder="e.g. O(1)"
                    value={draft.solution.spaceComplexity}
                    onChange={(e) => updateSolution("spaceComplexity", e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </form>
    </AdminModal>
  );
};

export default CodingProblemForm;
