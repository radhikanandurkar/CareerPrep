import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "../../context/AuthContext.jsx";
import PersonalInfoForm from "../../components/resume/PersonalInfoForm.jsx";
import ObjectiveForm from "../../components/resume/ObjectiveForm.jsx";
import SkillsForm from "../../components/resume/SkillsForm.jsx";
import EntryListSection from "../../components/resume/EntryListSection.jsx";
import ResumePreview from "../../components/resume/ResumePreview.jsx";
import CompletionMeter from "../../components/resume/CompletionMeter.jsx";
import ResumeScoreCard from "../../components/resume/ResumeScoreCard.jsx";
import { getMyResume, createResume, updateResume } from "../../services/resumeService.js";
import {
  emptyPersonalInfo,
  emptyEducationEntry,
  emptyProjectEntry,
  emptyExperienceEntry,
  emptyCertificationEntry,
  emptyAchievementEntry,
  validateEducationEntry,
  validateProjectEntry,
  validateExperienceEntry,
  validateCertificationEntry,
  validateAchievementEntry,
  getResumeCompletion,
  getResumeScore,
  fromApiResume,
  toApiResumePayload,
} from "../../utils/resumeFormat.js";

const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35 },
};

const ResumeBuilder = () => {
  const { user } = useAuth();

  // Pre-fill what we already know from the logged-in account — everything
  // stays fully editable and nothing is sent anywhere.
  const [personalInfo, setPersonalInfo] = useState(() => ({
    ...emptyPersonalInfo(),
    fullName: user?.name || "",
    email: user?.email || "",
  }));
  const [objective, setObjective] = useState("");
  const [education, setEducation] = useState(() =>
    user?.collegeName
      ? [{ ...emptyEducationEntry(), college: user.collegeName, branch: user.branch || "", year: user.graduationYear ? String(user.graduationYear) : "" }]
      : []
  );
  const [skills, setSkills] = useState([]);
  const [projects, setProjects] = useState([]);
  const [experience, setExperience] = useState([]);
  const [certifications, setCertifications] = useState([]);
  const [achievements, setAchievements] = useState([]);

  // Backend wiring: whether a resume already exists for this account
  // (decides POST vs PUT), the initial-load state, and the save-button
  // state/feedback. None of the form/list components above need to know
  // any of this exists.
  const [hasResume, setHasResume] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);

  const resume = useMemo(
    () => ({ personalInfo, objective, education, skills, projects, experience, certifications, achievements }),
    [personalInfo, objective, education, skills, projects, experience, certifications, achievements]
  );

  const completion = useMemo(() => getResumeCompletion(resume), [resume]);
  const resumeScore = useMemo(() => getResumeScore(resume), [resume]);

  const applyResumeData = (data) => {
    const mapped = fromApiResume(data);
    setPersonalInfo(mapped.personalInfo);
    setObjective(mapped.objective);
    setEducation(mapped.education);
    setSkills(mapped.skills);
    setProjects(mapped.projects);
    setExperience(mapped.experience);
    setCertifications(mapped.certifications);
    setAchievements(mapped.achievements);
  };

  // Load the logged-in user's saved resume, if any, when the page opens.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setLoadError("");

    getMyResume()
      .then((data) => {
        if (cancelled) return;
        applyResumeData(data);
        setHasResume(true);
      })
      .catch((err) => {
        if (cancelled) return;
        if (err.response?.status === 404) {
          // No resume saved yet — keep the account-prefilled defaults above.
          setHasResume(false);
        } else {
          setLoadError("Couldn't load your saved resume right now. You can still fill this in and save.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Auto-dismiss the success banner after a few seconds.
  useEffect(() => {
    if (!saveSuccess) return undefined;
    const timer = setTimeout(() => setSaveSuccess(false), 4000);
    return () => clearTimeout(timer);
  }, [saveSuccess]);

  const handlePrint = () => window.print();

  const handleSave = async () => {
    setSaving(true);
    setSaveError("");
    setSaveSuccess(false);
    const payload = toApiResumePayload(resume);

    try {
      const saved = hasResume ? await updateResume(payload) : await createResume(payload);
      applyResumeData(saved);
      setHasResume(true);
      setSaveSuccess(true);
    } catch (err) {
      setSaveError(err.response?.data?.message || "Couldn't save your resume. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="card-cp p-5 text-center no-print">
        <div className="spinner-border text-accent" role="status">
          <span className="visually-hidden">Loading your resume...</span>
        </div>
      </div>
    );
  }

  return (
    <div>
      <motion.div {...fadeUp} className="d-flex flex-wrap align-items-start justify-content-between gap-3 mb-4 no-print">
        <div className="d-flex align-items-start gap-3">
          <div className="dashboard-greeting-icon">
            <i className="bi bi-file-earmark-person-fill"></i>
          </div>
          <div>
            <span className="eyebrow">Resume</span>
            <h2 className="font-display fw-bold mb-1">Resume Builder</h2>
            <p className="text-muted mb-0" style={{ maxWidth: "56ch" }}>
              Fill in each section on the left and watch a clean, ATS-friendly resume take shape on the right. Your
              progress is saved to your account whenever you hit Save.
            </p>
          </div>
        </div>
        <div className="d-flex gap-2 flex-shrink-0">
          <button type="button" className="btn btn-outline-secondary" onClick={handlePrint}>
            <i className="bi bi-printer-fill me-1"></i>
            Print / Download PDF
          </button>
          <button type="button" className="btn btn-accent" onClick={handleSave} disabled={saving}>
            {saving ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                Saving...
              </>
            ) : (
              <>
                <i className="bi bi-cloud-arrow-up-fill me-1"></i>
                Save Resume
              </>
            )}
          </button>
        </div>
      </motion.div>

      {loadError && (
        <div className="alert alert-danger py-2 d-flex align-items-center gap-2 no-print mb-4" role="alert">
          <i className="bi bi-exclamation-circle"></i>
          <span>{loadError}</span>
        </div>
      )}
      {saveError && (
        <div className="alert alert-danger py-2 d-flex align-items-center gap-2 no-print mb-4" role="alert">
          <i className="bi bi-exclamation-circle"></i>
          <span>{saveError}</span>
        </div>
      )}
      {saveSuccess && (
        <div className="alert alert-success py-2 d-flex align-items-center gap-2 no-print mb-4" role="status">
          <i className="bi bi-check-circle"></i>
          <span>Resume saved successfully.</span>
        </div>
      )}

      <div className="row g-4">
        {/* ---------------- Form column ---------------- */}
        <div className="col-lg-6 no-print">
          <motion.div {...fadeUp} className="card-cp p-4 mb-3">
            <CompletionMeter percent={completion} />
          </motion.div>

          <motion.div {...fadeUp} className="card-cp p-4 mb-3 no-print">
            <ResumeScoreCard resumeScore={resumeScore} completionPercent={completion} />
          </motion.div>

          <motion.div {...fadeUp} className="card-cp p-4 mb-3">
            <span className="eyebrow d-block mb-3">Personal Information</span>
            <PersonalInfoForm info={personalInfo} onChange={setPersonalInfo} />
          </motion.div>

          <motion.div {...fadeUp} className="card-cp p-4 mb-3">
            <ObjectiveForm value={objective} onChange={setObjective} />
          </motion.div>

          <motion.div {...fadeUp} className="card-cp p-4 mb-3">
            <span className="eyebrow d-block mb-3">Education</span>
            <EntryListSection
              entries={education}
              onChange={setEducation}
              createEntry={emptyEducationEntry}
              validate={validateEducationEntry}
              addLabel="Add education"
              emptyIcon="bi-mortarboard"
              emptyHint="Add your college, degree and year to get started."
              renderFields={(entry, errors, update) => (
                <div className="row g-2">
                  <div className="col-md-6">
                    <input
                      type="text"
                      className={`form-control form-control-sm ${errors.college ? "is-invalid" : ""}`}
                      placeholder="College *"
                      value={entry.college}
                      onChange={(e) => update({ college: e.target.value })}
                    />
                    {errors.college && <div className="invalid-feedback">{errors.college}</div>}
                  </div>
                  <div className="col-md-6">
                    <input
                      type="text"
                      className={`form-control form-control-sm ${errors.degree ? "is-invalid" : ""}`}
                      placeholder="Degree *"
                      value={entry.degree}
                      onChange={(e) => update({ degree: e.target.value })}
                    />
                    {errors.degree && <div className="invalid-feedback">{errors.degree}</div>}
                  </div>
                  <div className="col-md-4">
                    <input
                      type="text"
                      className={`form-control form-control-sm ${errors.branch ? "is-invalid" : ""}`}
                      placeholder="Branch *"
                      value={entry.branch}
                      onChange={(e) => update({ branch: e.target.value })}
                    />
                    {errors.branch && <div className="invalid-feedback">{errors.branch}</div>}
                  </div>
                  <div className="col-md-4">
                    <input
                      type="text"
                      inputMode="numeric"
                      className={`form-control form-control-sm ${errors.year ? "is-invalid" : ""}`}
                      placeholder="Year *"
                      value={entry.year}
                      onChange={(e) => update({ year: e.target.value })}
                    />
                    {errors.year && <div className="invalid-feedback">{errors.year}</div>}
                  </div>
                  <div className="col-md-4">
                    <input
                      type="text"
                      inputMode="decimal"
                      className={`form-control form-control-sm ${errors.cgpa ? "is-invalid" : ""}`}
                      placeholder="CGPA"
                      value={entry.cgpa}
                      onChange={(e) => update({ cgpa: e.target.value })}
                    />
                    {errors.cgpa && <div className="invalid-feedback">{errors.cgpa}</div>}
                  </div>
                </div>
              )}
            />
          </motion.div>

          <motion.div {...fadeUp} className="card-cp p-4 mb-3">
            <SkillsForm skills={skills} onChange={setSkills} />
          </motion.div>

          <motion.div {...fadeUp} className="card-cp p-4 mb-3">
            <span className="eyebrow d-block mb-3">Projects</span>
            <EntryListSection
              entries={projects}
              onChange={setProjects}
              createEntry={emptyProjectEntry}
              validate={validateProjectEntry}
              addLabel="Add project"
              emptyIcon="bi-kanban"
              emptyHint="Showcase 2-3 projects that best demonstrate your skills."
              renderFields={(entry, errors, update) => (
                <div className="row g-2">
                  <div className="col-12">
                    <input
                      type="text"
                      className={`form-control form-control-sm ${errors.name ? "is-invalid" : ""}`}
                      placeholder="Project name *"
                      value={entry.name}
                      onChange={(e) => update({ name: e.target.value })}
                    />
                    {errors.name && <div className="invalid-feedback">{errors.name}</div>}
                  </div>
                  <div className="col-12">
                    <textarea
                      className={`form-control form-control-sm ${errors.description ? "is-invalid" : ""}`}
                      rows={2}
                      placeholder="Short description *"
                      value={entry.description}
                      onChange={(e) => update({ description: e.target.value })}
                    ></textarea>
                    {errors.description && <div className="invalid-feedback">{errors.description}</div>}
                  </div>
                  <div className="col-12">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Technologies used (comma separated)"
                      value={entry.technologies}
                      onChange={(e) => update({ technologies: e.target.value })}
                    />
                  </div>
                </div>
              )}
            />
          </motion.div>

          <motion.div {...fadeUp} className="card-cp p-4 mb-3">
            <span className="eyebrow d-block mb-3">Experience / Internship</span>
            <EntryListSection
              entries={experience}
              onChange={setExperience}
              createEntry={emptyExperienceEntry}
              validate={validateExperienceEntry}
              addLabel="Add experience"
              emptyIcon="bi-briefcase"
              emptyHint="No experience yet? Skip this — it's optional."
              renderFields={(entry, errors, update) => (
                <div className="row g-2">
                  <div className="col-md-6">
                    <input
                      type="text"
                      className={`form-control form-control-sm ${errors.role ? "is-invalid" : ""}`}
                      placeholder="Role / Title *"
                      value={entry.role}
                      onChange={(e) => update({ role: e.target.value })}
                    />
                    {errors.role && <div className="invalid-feedback">{errors.role}</div>}
                  </div>
                  <div className="col-md-6">
                    <input
                      type="text"
                      className={`form-control form-control-sm ${errors.organization ? "is-invalid" : ""}`}
                      placeholder="Organization *"
                      value={entry.organization}
                      onChange={(e) => update({ organization: e.target.value })}
                    />
                    {errors.organization && <div className="invalid-feedback">{errors.organization}</div>}
                  </div>
                  <div className="col-12">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Duration (e.g. Jun 2025 – Aug 2025)"
                      value={entry.duration}
                      onChange={(e) => update({ duration: e.target.value })}
                    />
                  </div>
                  <div className="col-12">
                    <textarea
                      className="form-control form-control-sm"
                      rows={2}
                      placeholder="What did you work on?"
                      value={entry.description}
                      onChange={(e) => update({ description: e.target.value })}
                    ></textarea>
                  </div>
                </div>
              )}
            />
          </motion.div>

          <motion.div {...fadeUp} className="card-cp p-4 mb-3">
            <span className="eyebrow d-block mb-3">Certifications</span>
            <EntryListSection
              entries={certifications}
              onChange={setCertifications}
              createEntry={emptyCertificationEntry}
              validate={validateCertificationEntry}
              addLabel="Add certification"
              emptyIcon="bi-patch-check"
              emptyHint="Add any relevant courses or certifications you've completed."
              renderFields={(entry, errors, update) => (
                <div className="row g-2">
                  <div className="col-md-5">
                    <input
                      type="text"
                      className={`form-control form-control-sm ${errors.title ? "is-invalid" : ""}`}
                      placeholder="Title *"
                      value={entry.title}
                      onChange={(e) => update({ title: e.target.value })}
                    />
                    {errors.title && <div className="invalid-feedback">{errors.title}</div>}
                  </div>
                  <div className="col-md-5">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Issued by"
                      value={entry.issuer}
                      onChange={(e) => update({ issuer: e.target.value })}
                    />
                  </div>
                  <div className="col-md-2">
                    <input
                      type="text"
                      inputMode="numeric"
                      className="form-control form-control-sm"
                      placeholder="Year"
                      value={entry.year}
                      onChange={(e) => update({ year: e.target.value })}
                    />
                  </div>
                </div>
              )}
            />
          </motion.div>

          <motion.div {...fadeUp} className="card-cp p-4 mb-3">
            <span className="eyebrow d-block mb-3">Achievements</span>
            <EntryListSection
              entries={achievements}
              onChange={setAchievements}
              createEntry={emptyAchievementEntry}
              validate={validateAchievementEntry}
              addLabel="Add achievement"
              emptyIcon="bi-trophy"
              emptyHint="Awards, competition wins, publications — anything you're proud of."
              renderFields={(entry, errors, update) => (
                <div>
                  <input
                    type="text"
                    className={`form-control form-control-sm ${errors.text ? "is-invalid" : ""}`}
                    placeholder="e.g. Winner, Smart India Hackathon 2025"
                    value={entry.text}
                    onChange={(e) => update({ text: e.target.value })}
                  />
                  {errors.text && <div className="invalid-feedback">{errors.text}</div>}
                </div>
              )}
            />
          </motion.div>
        </div>

        {/* ---------------- Live preview column ---------------- */}
        <div className="col-lg-6">
          <div className="resume-preview-sticky">
            <span className="eyebrow d-block mb-2 no-print">Live preview</span>
            <div className="resume-preview-frame">
              <ResumePreview resume={resume} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResumeBuilder;
