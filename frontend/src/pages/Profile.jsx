import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { getMyProfile, updateMyProfile } from "../services/profileService.js";
import { getMyProgress } from "../services/progressService.js";
import {
  emptyProfile,
  fromApiProfile,
  toApiProfilePayload,
  validateProfile,
  getProfileCompletion,
  completionMeta,
  ACADEMIC_YEARS,
} from "../utils/profileFormat.js";

import ReadinessGauge from "../components/dashboard/ReadinessGauge.jsx";
import AvatarField from "../components/profile/AvatarField.jsx";
import SkillsInput from "../components/profile/SkillsInput.jsx";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, delay },
});

// One row in "view" mode — icon, label, value. Reuses the same visual
// pattern as the Dashboard's Snapshot card (.readiness-mini-stat).
const ViewRow = ({ icon, label, value, isList }) => (
  <div className="profile-view-row">
    <span className="profile-view-icon">
      <i className={`bi ${icon}`}></i>
    </span>
    <div className="flex-grow-1 min-w-0">
      <span className="profile-view-label">{label}</span>
      {isList ? (
        Array.isArray(value) && value.length > 0 ? (
          <div className="d-flex flex-wrap gap-2 mt-1">
            {value.map((skill) => (
              <span className="chip chip-skill" key={skill}>
                {skill}
              </span>
            ))}
          </div>
        ) : (
          <p className="profile-skills-empty">No skills added yet.</p>
        )
      ) : (
        <p className={`profile-view-value mb-0 ${value ? "" : "empty"}`}>{value || "Not added yet"}</p>
      )}
    </div>
  </div>
);

const FIELD_META = [
  { key: "name", label: "Full Name", icon: "bi-person-fill", type: "text", required: true },
  { key: "email", label: "Email", icon: "bi-envelope-fill", type: "email", required: true },
  { key: "phone", label: "Phone", icon: "bi-telephone-fill", type: "tel", placeholder: "+91 98765 43210" },
  { key: "collegeName", label: "College", icon: "bi-building", type: "text", required: true },
  { key: "branch", label: "Branch", icon: "bi-diagram-3-fill", type: "text", required: true },
  { key: "github", label: "GitHub", icon: "bi-github", type: "url", placeholder: "https://github.com/username" },
  { key: "linkedin", label: "LinkedIn", icon: "bi-linkedin", type: "url", placeholder: "https://linkedin.com/in/username" },
];

const Profile = () => {
  const [profile, setProfile] = useState(emptyProfile());
  const [draft, setDraft] = useState(emptyProfile());
  const [editing, setEditing] = useState(false);
  const [attemptedSave, setAttemptedSave] = useState(false);

  const [readiness, setReadiness] = useState(null);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError("");

    Promise.all([
      getMyProfile(),
      // Placement readiness comes from the existing Progress API — not
      // recomputed here, so it can never disagree with the Progress page.
      getMyProgress().catch(() => null),
    ])
      .then(([profileData, progressData]) => {
        if (cancelled) return;
        const mapped = fromApiProfile(profileData);
        setProfile(mapped);
        setDraft(mapped);
        setReadiness(progressData ? progressData.placementReadiness : null);
      })
      .catch(() => {
        if (!cancelled) setLoadError("Couldn't load your profile right now. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Auto-dismiss the success banner after a few seconds.
  useEffect(() => {
    if (!saveSuccess) return undefined;
    const timer = setTimeout(() => setSaveSuccess(false), 4000);
    return () => clearTimeout(timer);
  }, [saveSuccess]);

  const errors = useMemo(() => validateProfile(draft), [draft]);
  const hasErrors = Object.keys(errors).length > 0;
  const completion = useMemo(() => getProfileCompletion(profile), [profile]);
  const completionLabel = completionMeta(completion);

  const touched = (key) => attemptedSave || String(draft[key] || "").trim().length > 0;

  const updateField = (key, value) => setDraft((prev) => ({ ...prev, [key]: value }));

  const handleEdit = () => {
    setDraft(profile);
    setAttemptedSave(false);
    setSaveError("");
    setSaveSuccess(false);
    setEditing(true);
  };

  const handleCancel = () => {
    setDraft(profile);
    setAttemptedSave(false);
    setSaveError("");
    setEditing(false);
  };

  const handleSave = async () => {
    setAttemptedSave(true);
    setSaveError("");

    if (hasErrors) {
      setSaveError("Please fix the highlighted fields before saving.");
      return;
    }

    setSaving(true);
    try {
      const saved = await updateMyProfile(toApiProfilePayload(draft));
      const mapped = fromApiProfile(saved);
      setProfile(mapped);
      setDraft(mapped);
      setEditing(false);
      setAttemptedSave(false);
      setSaveSuccess(true);
    } catch (err) {
      setSaveError(err.response?.data?.message || "Couldn't save your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="card-cp p-5 text-center">
        <div className="spinner-border text-accent" role="status">
          <span className="visually-hidden">Loading your profile...</span>
        </div>
      </div>
    );
  }

  return (
    <section>
      <motion.div {...fadeUp()} className="d-flex align-items-start gap-3 mb-4">
        <div className="dashboard-greeting-icon">
          <i className="bi bi-person-circle"></i>
        </div>
        <div>
          <span className="eyebrow">Profile</span>
          <h2 className="font-display fw-bold mb-1">Your Profile</h2>
          <p className="text-muted mb-0">Manage your account details, college info and skills.</p>
        </div>
      </motion.div>

      {loadError && (
        <div className="alert alert-danger py-2 d-flex align-items-center gap-2 mb-4" role="alert">
          <i className="bi bi-exclamation-circle"></i>
          <span>{loadError}</span>
        </div>
      )}

      {!loadError && (
        <>
          {saveError && (
            <div className="alert alert-danger py-2 d-flex align-items-center gap-2 mb-4" role="alert">
              <i className="bi bi-exclamation-circle"></i>
              <span>{saveError}</span>
            </div>
          )}
          {saveSuccess && (
            <div className="alert alert-success py-2 d-flex align-items-center gap-2 mb-4" role="status">
              <i className="bi bi-check-circle"></i>
              <span>Profile saved successfully.</span>
            </div>
          )}

          <div className="row g-4">
            {/* ---------------- Left column: avatar + stats ---------------- */}
            <div className="col-lg-4">
              <motion.div {...fadeUp(0.05)} className="card-cp p-4 mb-4">
                <AvatarField
                  name={draft.name || profile.name}
                  avatarUrl={editing ? draft.avatar : profile.avatar}
                  editing={editing}
                  value={draft.avatar}
                  onChange={(value) => updateField("avatar", value)}
                  error={touched("avatar") ? errors.avatar : ""}
                />
                <div className="text-center mt-2">
                  <h5 className="font-display fw-bold mb-0">{profile.name || "Your name"}</h5>
                  <p className="text-muted small mb-0">{profile.email}</p>
                </div>
              </motion.div>

              <motion.div {...fadeUp(0.1)} className="card-cp p-4 mb-4">
                <div className="d-flex align-items-center justify-content-between mb-2">
                  <span className="text-muted small fw-semibold">Profile completion</span>
                  <span className={`chip ${completionLabel.className}`}>{completionLabel.label}</span>
                </div>
                <div className="test-progress-track mb-2">
                  <div className="test-progress-fill" style={{ width: `${completion}%` }}></div>
                </div>
                <p className="text-muted small mb-0">{completion}% complete</p>
              </motion.div>

              <motion.div {...fadeUp(0.15)} className="card-cp readiness-hero p-4 text-center">
                <span className="eyebrow mb-2">Placement Readiness</span>
                <ReadinessGauge value={readiness ?? 0} />
                <p className="text-muted small mb-0 mt-2">
                  {readiness === null ? "Visit the Progress page to build up your readiness score." : "Blended from aptitude, coding, interviews & resume"}
                </p>
              </motion.div>
            </div>

            {/* ---------------- Right column: profile fields ---------------- */}
            <div className="col-lg-8">
              <motion.div {...fadeUp(0.05)} className="card-cp p-4">
                <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
                  <span className="eyebrow mb-0">Account details</span>
                  {!editing ? (
                    <button type="button" className="btn btn-accent btn-sm" onClick={handleEdit}>
                      <i className="bi bi-pencil-fill me-1"></i>
                      Edit Profile
                    </button>
                  ) : (
                    <div className="d-flex gap-2">
                      <button type="button" className="btn btn-outline-secondary btn-sm" onClick={handleCancel} disabled={saving}>
                        Cancel
                      </button>
                      <button type="button" className="btn btn-accent btn-sm" onClick={handleSave} disabled={saving}>
                        {saving ? (
                          <>
                            <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                            Saving...
                          </>
                        ) : (
                          <>
                            <i className="bi bi-cloud-arrow-up-fill me-1"></i>
                            Save Changes
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {!editing ? (
                  <div>
                    {FIELD_META.map((field) => (
                      <ViewRow key={field.key} icon={field.icon} label={field.label} value={profile[field.key]} />
                    ))}
                    <ViewRow icon="bi-mortarboard-fill" label="Academic Year" value={profile.academicYear} />
                    <ViewRow icon="bi-stars" label="Skills" value={profile.skills} isList />
                  </div>
                ) : (
                  <div className="row g-3">
                    {FIELD_META.map((field) => (
                      <div className="col-md-6" key={field.key}>
                        <label className="form-label" htmlFor={`profile-${field.key}`}>
                          <i className={`bi ${field.icon} me-1`}></i>
                          {field.label}
                          {field.required && <span className="text-accent"> *</span>}
                        </label>
                        <input
                          id={`profile-${field.key}`}
                          type={field.type}
                          className={`form-control ${touched(field.key) && errors[field.key] ? "is-invalid" : ""}`}
                          placeholder={field.placeholder || ""}
                          value={draft[field.key]}
                          onChange={(e) => updateField(field.key, e.target.value)}
                        />
                        {touched(field.key) && errors[field.key] && <div className="invalid-feedback">{errors[field.key]}</div>}
                      </div>
                    ))}

                    <div className="col-md-6">
                      <label className="form-label" htmlFor="profile-academicYear">
                        <i className="bi bi-mortarboard-fill me-1"></i>
                        Academic Year
                      </label>
                      <select
                        id="profile-academicYear"
                        className={`form-select ${touched("academicYear") && errors.academicYear ? "is-invalid" : ""}`}
                        value={draft.academicYear}
                        onChange={(e) => updateField("academicYear", e.target.value)}
                      >
                        <option value="">Select year</option>
                        {ACADEMIC_YEARS.map((year) => (
                          <option key={year} value={year}>
                            {year}
                          </option>
                        ))}
                      </select>
                      {touched("academicYear") && errors.academicYear && (
                        <div className="invalid-feedback">{errors.academicYear}</div>
                      )}
                    </div>

                    <div className="col-12">
                      <SkillsInput skills={draft.skills} onChange={(skills) => updateField("skills", skills)} />
                    </div>
                  </div>
                )}
              </motion.div>
            </div>
          </div>
        </>
      )}
    </section>
  );
};

export default Profile;
