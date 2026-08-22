import { isValidEmail } from "./validators.js";

// Generates a reasonably-unique id for locally-managed list entries
// (education, projects, experience, certifications, achievements).
export const makeEntryId = () =>
  typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `entry-${Date.now()}-${Math.random().toString(16).slice(2)}`;

export const PHONE_REGEX = /^[+]?[\d\s()-]{7,15}$/;
export const URL_REGEX = /^https?:\/\/[^\s]+\.[^\s]+$/i;

export const emptyPersonalInfo = () => ({
  fullName: "",
  email: "",
  phone: "",
  location: "",
  linkedin: "",
  github: "",
});

export const emptyEducationEntry = () => ({
  id: makeEntryId(),
  college: "",
  degree: "",
  branch: "",
  year: "",
  cgpa: "",
});

export const emptyProjectEntry = () => ({
  id: makeEntryId(),
  name: "",
  description: "",
  technologies: "",
});

export const emptyExperienceEntry = () => ({
  id: makeEntryId(),
  role: "",
  organization: "",
  duration: "",
  description: "",
});

export const emptyCertificationEntry = () => ({
  id: makeEntryId(),
  title: "",
  issuer: "",
  year: "",
});

export const emptyAchievementEntry = () => ({
  id: makeEntryId(),
  text: "",
});

export const emptyResume = () => ({
  personalInfo: emptyPersonalInfo(),
  objective: "",
  education: [],
  skills: [],
  projects: [],
  experience: [],
  certifications: [],
  achievements: [],
});

// ---------- Validation ----------
// Each validator returns an { [field]: message } error map — empty object
// means the entry is valid. Only fields with real content are checked so
// partially-filled optional rows don't block the rest of the form.

export const validatePersonalInfo = (info) => {
  const errors = {};
  if (!info.fullName.trim()) errors.fullName = "Full name is required";
  if (!info.email.trim()) errors.email = "Email is required";
  else if (!isValidEmail(info.email)) errors.email = "Enter a valid email address";
  if (info.phone.trim() && !PHONE_REGEX.test(info.phone.trim())) errors.phone = "Enter a valid phone number";
  if (info.linkedin.trim() && !URL_REGEX.test(info.linkedin.trim())) errors.linkedin = "Enter a full URL (https://...)";
  if (info.github.trim() && !URL_REGEX.test(info.github.trim())) errors.github = "Enter a full URL (https://...)";
  return errors;
};

export const validateEducationEntry = (entry) => {
  const errors = {};
  if (!entry.college.trim()) errors.college = "College is required";
  if (!entry.degree.trim()) errors.degree = "Degree is required";
  if (!entry.branch.trim()) errors.branch = "Branch is required";
  if (!entry.year.trim()) errors.year = "Year is required";
  else if (!/^\d{4}$/.test(entry.year.trim())) errors.year = "Enter a 4-digit year";
  if (entry.cgpa.trim() && (Number.isNaN(Number(entry.cgpa)) || Number(entry.cgpa) < 0 || Number(entry.cgpa) > 10)) {
    errors.cgpa = "Enter a CGPA between 0 and 10";
  }
  return errors;
};

export const validateProjectEntry = (entry) => {
  const errors = {};
  if (!entry.name.trim()) errors.name = "Project name is required";
  if (!entry.description.trim()) errors.description = "A short description is required";
  return errors;
};

export const validateExperienceEntry = (entry) => {
  const errors = {};
  if (!entry.role.trim()) errors.role = "Role/title is required";
  if (!entry.organization.trim()) errors.organization = "Organization is required";
  return errors;
};

export const validateCertificationEntry = (entry) => {
  const errors = {};
  if (!entry.title.trim()) errors.title = "Certification title is required";
  return errors;
};

export const validateAchievementEntry = (entry) => {
  const errors = {};
  if (!entry.text.trim()) errors.text = "Achievement can't be empty";
  return errors;
};

const isEntryComplete = (entry, validator) => Object.keys(validator(entry)).length === 0;

// ---------- Completion percentage ----------
// 8 equally-weighted checklist items, one per resume section. A section
// counts as "done" once it has at least one fully-valid entry (or, for
// personal info/objective, once its own fields are filled in).
export const getResumeCompletion = (resume) => {
  const checks = [
    Object.keys(validatePersonalInfo(resume.personalInfo)).length === 0 && resume.personalInfo.phone.trim() && resume.personalInfo.location.trim(),
    resume.objective.trim().length > 0,
    resume.education.length > 0 && resume.education.some((e) => isEntryComplete(e, validateEducationEntry)),
    resume.skills.length > 0,
    resume.projects.length > 0 && resume.projects.some((p) => isEntryComplete(p, validateProjectEntry)),
    resume.experience.length > 0 && resume.experience.some((e) => isEntryComplete(e, validateExperienceEntry)),
    resume.certifications.length > 0 && resume.certifications.some((c) => isEntryComplete(c, validateCertificationEntry)),
    resume.achievements.length > 0 && resume.achievements.some((a) => isEntryComplete(a, validateAchievementEntry)),
  ];

  const done = checks.filter(Boolean).length;
  return Math.round((done / checks.length) * 100);
};

export const completionMeta = (percent) => {
  if (percent >= 85) return { label: "Ready to send", className: "chip-easy" };
  if (percent >= 50) return { label: "Almost there", className: "chip-medium" };
  return { label: "Just getting started", className: "chip-hard" };
};

// ---------- API <-> form mapping ----------
// The backend stores repeatable sections as Mongo subdocuments (each with
// its own _id) while the form keeps a client-side `id` on every entry for
// React keys and add/remove/update lookups. These helpers translate
// between the two shapes so EntryListSection and friends never need to
// know the resume came from an API at all.

export const fromApiResume = (data = {}) => ({
  personalInfo: { ...emptyPersonalInfo(), ...(data.personalInfo || {}) },
  objective: data.objective || "",
  education: (data.education || []).map((entry) => ({
    id: entry._id ? String(entry._id) : makeEntryId(),
    college: entry.college || "",
    degree: entry.degree || "",
    branch: entry.branch || "",
    year: entry.year || "",
    cgpa: entry.cgpa || "",
  })),
  skills: data.skills || [],
  projects: (data.projects || []).map((entry) => ({
    id: entry._id ? String(entry._id) : makeEntryId(),
    name: entry.name || "",
    description: entry.description || "",
    technologies: entry.technologies || "",
  })),
  experience: (data.experience || []).map((entry) => ({
    id: entry._id ? String(entry._id) : makeEntryId(),
    role: entry.role || "",
    organization: entry.organization || "",
    duration: entry.duration || "",
    description: entry.description || "",
  })),
  certifications: (data.certifications || []).map((entry) => ({
    id: entry._id ? String(entry._id) : makeEntryId(),
    title: entry.title || "",
    issuer: entry.issuer || "",
    year: entry.year || "",
  })),
  achievements: (data.achievements || []).map((entry) => ({
    id: entry._id ? String(entry._id) : makeEntryId(),
    text: entry.text || "",
  })),
});

// Strips the client-only `id` field before a section array is sent to the
// API — the backend assigns its own subdocument ids.
export const stripEntryId = (entries) => entries.map(({ id, ...rest }) => rest);

export const toApiResumePayload = (resume) => ({
  personalInfo: resume.personalInfo,
  objective: resume.objective,
  education: stripEntryId(resume.education),
  skills: resume.skills,
  projects: stripEntryId(resume.projects),
  experience: stripEntryId(resume.experience),
  certifications: stripEntryId(resume.certifications),
  achievements: stripEntryId(resume.achievements),
});

// ---------- Resume score ----------
// A simple, transparent rule-based score out of 100: each resume section
// is worth a fixed number of points (its "weight") and either earns the
// full weight (section is present/complete) or nothing at all. Weights
// are hand-picked by importance and add up to exactly 100, so the score
// is easy to explain: "Projects are worth 15 points because they matter
// a lot to recruiters; a career objective is worth 5 because it's nice
// to have but optional." No AI, no external calls — just these rules.
export const RESUME_SCORE_SECTIONS = [
  { key: "personalInfo", label: "Personal Information", weight: 10 },
  { key: "objective", label: "Career Objective", weight: 5 },
  { key: "education", label: "Education", weight: 15 },
  { key: "skills", label: "Skills", weight: 15 },
  { key: "projects", label: "Projects", weight: 15 },
  { key: "experience", label: "Experience / Internship", weight: 15 },
  { key: "certifications", label: "Certifications", weight: 10 },
  { key: "achievements", label: "Achievements", weight: 5 },
  { key: "github", label: "GitHub", weight: 5 },
  { key: "linkedin", label: "LinkedIn", weight: 5 },
];

const SECTION_SUGGESTIONS = {
  personalInfo: "Fill in your phone number and location so recruiters can reach you.",
  objective: "Write a one or two line career objective summarizing your goals.",
  education: "Add at least one complete education entry (college, degree, branch, year).",
  skills: "List a few technical or soft skills relevant to the roles you want.",
  projects: "Add at least one project with a name and a short description.",
  experience: "Add any work experience or internship, even a short one.",
  certifications: "Add relevant certifications or completed courses.",
  achievements: "Mention an award, hackathon win, or another achievement.",
  github: "Add a full link to your GitHub profile (https://...).",
  linkedin: "Add a full link to your LinkedIn profile (https://...).",
};

// Which sections are considered "done" — reuses the same per-entry
// validators as the completion meter above, so the two stay consistent.
const getResumeSectionStatus = (resume) => ({
  personalInfo:
    Object.keys(validatePersonalInfo(resume.personalInfo)).length === 0 &&
    resume.personalInfo.phone.trim().length > 0 &&
    resume.personalInfo.location.trim().length > 0,
  objective: resume.objective.trim().length > 0,
  education: resume.education.some((e) => isEntryComplete(e, validateEducationEntry)),
  skills: resume.skills.length > 0,
  projects: resume.projects.some((p) => isEntryComplete(p, validateProjectEntry)),
  experience: resume.experience.some((e) => isEntryComplete(e, validateExperienceEntry)),
  certifications: resume.certifications.some((c) => isEntryComplete(c, validateCertificationEntry)),
  achievements: resume.achievements.some((a) => isEntryComplete(a, validateAchievementEntry)),
  github: resume.personalInfo.github.trim().length > 0 && URL_REGEX.test(resume.personalInfo.github.trim()),
  linkedin: resume.personalInfo.linkedin.trim().length > 0 && URL_REGEX.test(resume.personalInfo.linkedin.trim()),
});

// Returns { score, percentage, completedSections, missingSections, suggestions }.
// `score` and `percentage` are the same number here (weights sum to 100)
// but are both returned since a score "out of 100" and a "% complete"
// are two different ideas callers may want to label differently.
export const getResumeScore = (resume) => {
  const status = getResumeSectionStatus(resume);

  const completedSections = [];
  const missingSections = [];
  const suggestions = [];
  let score = 0;

  RESUME_SCORE_SECTIONS.forEach(({ key, label, weight }) => {
    if (status[key]) {
      score += weight;
      completedSections.push({ key, label, weight });
    } else {
      missingSections.push({ key, label, weight });
      suggestions.push(SECTION_SUGGESTIONS[key]);
    }
  });

  return {
    score,
    percentage: score,
    completedSections,
    missingSections,
    suggestions,
  };
};

export const scoreMeta = (score) => {
  if (score >= 85) return { label: "Strong resume", className: "chip-easy" };
  if (score >= 50) return { label: "Needs a few additions", className: "chip-medium" };
  return { label: "Needs work", className: "chip-hard" };
};
