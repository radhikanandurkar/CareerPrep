import { useMemo, useState } from "react";
import AdminModal from "../AdminModal.jsx";
import TagsField from "../TagsField.jsx";
import { adminCreateCompany, adminUpdateCompany } from "../../../services/adminService.js";
import {
  emptyCompany,
  fromApiCompany,
  toApiCompanyPayload,
  validateCompany,
  COMPANY_STATUSES,
  DIFFICULTIES,
} from "../../../utils/adminFormat.js";

const CompanyForm = ({ item, onClose, onSaved }) => {
  const isEdit = Boolean(item);
  const [draft, setDraft] = useState(() => (item ? fromApiCompany(item) : emptyCompany()));
  const [attemptedSave, setAttemptedSave] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const errors = useMemo(() => validateCompany(draft), [draft]);
  const hasErrors = Object.keys(errors).length > 0;
  const showError = (key) => attemptedSave && errors[key];

  const update = (key, value) => setDraft((prev) => ({ ...prev, [key]: value }));
  const updateNested = (group, key, value) => setDraft((prev) => ({ ...prev, [group]: { ...prev[group], [key]: value } }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setAttemptedSave(true);
    setSubmitError("");

    if (hasErrors) return;

    setSaving(true);
    try {
      const payload = toApiCompanyPayload(draft);
      const saved = isEdit ? await adminUpdateCompany(item._id, payload) : await adminCreateCompany(payload);
      onSaved(saved, !isEdit);
    } catch (err) {
      setSubmitError(err.response?.data?.message || "Couldn't save this company. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminModal
      title={isEdit ? "Edit company" : "Add company"}
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onClose} disabled={saving}>
            Cancel
          </button>
          <button type="submit" form="company-form" className="btn btn-accent btn-sm" disabled={saving}>
            {saving ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Saving...
              </>
            ) : (
              "Save company"
            )}
          </button>
        </>
      }
    >
      <form id="company-form" onSubmit={handleSubmit} noValidate>
        {submitError && (
          <div className="alert alert-danger py-2 d-flex align-items-center gap-2 mb-3" role="alert">
            <i className="bi bi-exclamation-circle"></i>
            <span>{submitError}</span>
          </div>
        )}

        <div className="row g-3">
          <div className="col-md-6">
            <label className="form-label">
              Company name <span className="text-accent">*</span>
            </label>
            <input
              className={`form-control ${showError("name") ? "is-invalid" : ""}`}
              value={draft.name}
              onChange={(e) => update("name", e.target.value)}
            />
            {showError("name") && <div className="invalid-feedback">{errors.name}</div>}
          </div>

          <div className="col-md-6">
            <label className="form-label">
              Industry <span className="text-accent">*</span>
            </label>
            <input
              className={`form-control ${showError("industry") ? "is-invalid" : ""}`}
              value={draft.industry}
              onChange={(e) => update("industry", e.target.value)}
            />
            {showError("industry") && <div className="invalid-feedback">{errors.industry}</div>}
          </div>

          <div className="col-12">
            <label className="form-label">
              Description <span className="text-accent">*</span>
            </label>
            <textarea
              className={`form-control ${showError("description") ? "is-invalid" : ""}`}
              rows={3}
              value={draft.description}
              onChange={(e) => update("description", e.target.value)}
            />
            {showError("description") && <div className="invalid-feedback">{errors.description}</div>}
          </div>

          <div className="col-md-6">
            <label className="form-label">
              Location <span className="text-accent">*</span>
            </label>
            <input
              className={`form-control ${showError("location") ? "is-invalid" : ""}`}
              value={draft.location}
              onChange={(e) => update("location", e.target.value)}
            />
            {showError("location") && <div className="invalid-feedback">{errors.location}</div>}
          </div>

          <div className="col-md-6">
            <label className="form-label">Logo URL</label>
            <input
              className={`form-control ${showError("logo") ? "is-invalid" : ""}`}
              placeholder="https://..."
              value={draft.logo}
              onChange={(e) => update("logo", e.target.value)}
            />
            {showError("logo") && <div className="invalid-feedback">{errors.logo}</div>}
          </div>

          <div className="col-md-6">
            <label className="form-label">Website</label>
            <input
              className={`form-control ${showError("website") ? "is-invalid" : ""}`}
              placeholder="https://..."
              value={draft.website}
              onChange={(e) => update("website", e.target.value)}
            />
            {showError("website") && <div className="invalid-feedback">{errors.website}</div>}
          </div>

          <div className="col-md-4">
            <label className="form-label">
              Minimum CGPA <span className="text-accent">*</span>
            </label>
            <input
              type="number"
              step="0.1"
              min="0"
              max="10"
              className={`form-control ${showError("minimumCGPA") ? "is-invalid" : ""}`}
              value={draft.minimumCGPA}
              onChange={(e) => update("minimumCGPA", e.target.value)}
            />
            {showError("minimumCGPA") && <div className="invalid-feedback">{errors.minimumCGPA}</div>}
          </div>

          <div className="col-md-4">
            <label className="form-label">
              Package min (LPA) <span className="text-accent">*</span>
            </label>
            <input
              type="number"
              min="0"
              className={`form-control ${showError("packageMin") ? "is-invalid" : ""}`}
              value={draft.package.min}
              onChange={(e) => updateNested("package", "min", e.target.value)}
            />
            {showError("packageMin") && <div className="invalid-feedback">{errors.packageMin}</div>}
          </div>

          <div className="col-md-4">
            <label className="form-label">
              Package max (LPA) <span className="text-accent">*</span>
            </label>
            <input
              type="number"
              min="0"
              className={`form-control ${showError("packageMax") ? "is-invalid" : ""}`}
              value={draft.package.max}
              onChange={(e) => updateNested("package", "max", e.target.value)}
            />
            {showError("packageMax") && <div className="invalid-feedback">{errors.packageMax}</div>}
          </div>

          <div className="col-md-3">
            <label className="form-label">
              Difficulty <span className="text-accent">*</span>
            </label>
            <select className="form-select" value={draft.difficulty} onChange={(e) => update("difficulty", e.target.value)}>
              {DIFFICULTIES.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-3">
            <label className="form-label">Status</label>
            <select className="form-select" value={draft.status} onChange={(e) => update("status", e.target.value)}>
              {COMPANY_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="col-md-3">
            <label className="form-label">Open positions</label>
            <input
              type="number"
              min="0"
              className="form-control"
              value={draft.openPositions}
              onChange={(e) => update("openPositions", e.target.value)}
            />
          </div>

          <div className="col-md-3">
            <label className="form-label">Drive date</label>
            <input type="date" className="form-control" value={draft.driveDate} onChange={(e) => update("driveDate", e.target.value)} />
          </div>

          <div className="col-md-3">
            <label className="form-label">Max backlogs allowed</label>
            <input
              type="number"
              min="0"
              className="form-control"
              value={draft.eligibility.maxBacklogs}
              onChange={(e) => updateNested("eligibility", "maxBacklogs", e.target.value)}
            />
          </div>

          <div className="col-12">
            <TagsField
              label="Required skills"
              values={draft.skills}
              onChange={(v) => update("skills", v)}
              placeholder="e.g. React — press Enter to add"
            />
          </div>

          <div className="col-md-6">
            <TagsField
              label="Eligible branches"
              values={draft.eligibility.branches}
              onChange={(v) => updateNested("eligibility", "branches", v)}
              placeholder="e.g. CSE — press Enter to add"
              helpText="Leave empty to allow every branch."
            />
          </div>

          <div className="col-md-6">
            <TagsField
              label="Eligible graduation years"
              values={draft.eligibility.graduationYears.map(String)}
              onChange={(v) => updateNested("eligibility", "graduationYears", v.map(Number))}
              placeholder="e.g. 2026 — press Enter to add"
              helpText="Leave empty to allow every year."
            />
          </div>

          <div className="col-12">
            <TagsField
              label="Selection rounds"
              values={draft.selectionRounds}
              onChange={(v) => update("selectionRounds", v)}
              placeholder="e.g. Online Assessment — press Enter to add"
            />
          </div>
        </div>
      </form>
    </AdminModal>
  );
};

export default CompanyForm;
