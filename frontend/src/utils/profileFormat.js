import { isValidEmail } from "./validators.js";
import { PHONE_REGEX, URL_REGEX } from "./resumeFormat.js";

export const ACADEMIC_YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "Final Year", "Graduated"];

export const emptyProfile = () => ({
  name: "",
  email: "",
  phone: "",
  collegeName: "",
  branch: "",
  academicYear: "",
  skills: [],
  github: "",
  linkedin: "",
  avatar: "",
});

// Maps the raw API user object onto the editable form shape used by this page.
export const fromApiProfile = (data = {}) => ({
  name: data.name || "",
  email: data.email || "",
  phone: data.phone || "",
  collegeName: data.collegeName || "",
  branch: data.branch || "",
  academicYear: data.academicYear || "",
  skills: Array.isArray(data.skills) ? data.skills : [],
  github: data.github || "",
  linkedin: data.linkedin || "",
  avatar: data.avatar || "",
});

// Only the fields this page owns — graduationYear/role/password are never
// touched here.
export const toApiProfilePayload = (profile) => ({
  name: profile.name.trim(),
  email: profile.email.trim(),
  phone: profile.phone.trim(),
  collegeName: profile.collegeName.trim(),
  branch: profile.branch.trim(),
  academicYear: profile.academicYear.trim(),
  skills: profile.skills,
  github: profile.github.trim(),
  linkedin: profile.linkedin.trim(),
  avatar: profile.avatar.trim(),
});

// Field-level validation for the edit form. Empty object == valid.
export const validateProfile = (profile) => {
  const errors = {};

  if (!profile.name.trim()) errors.name = "Full name is required";
  else if (profile.name.trim().length < 2 || profile.name.trim().length > 80) {
    errors.name = "Full name must be between 2 and 80 characters";
  }

  if (!profile.email.trim()) errors.email = "Email is required";
  else if (!isValidEmail(profile.email)) errors.email = "Enter a valid email address";

  if (profile.phone.trim() && !PHONE_REGEX.test(profile.phone.trim())) {
    errors.phone = "Enter a valid phone number";
  }

  if (!profile.collegeName.trim()) errors.collegeName = "College is required";
  if (!profile.branch.trim()) errors.branch = "Branch is required";

  if (profile.academicYear.trim() && !ACADEMIC_YEARS.includes(profile.academicYear.trim())) {
    errors.academicYear = "Choose a valid academic year";
  }

  if (profile.github.trim() && !URL_REGEX.test(profile.github.trim())) {
    errors.github = "Enter a full GitHub URL (https://...)";
  }

  if (profile.linkedin.trim() && !URL_REGEX.test(profile.linkedin.trim())) {
    errors.linkedin = "Enter a full LinkedIn URL (https://...)";
  }

  if (profile.avatar.trim() && !URL_REGEX.test(profile.avatar.trim())) {
    errors.avatar = "Enter a full image URL (https://...)";
  }

  return errors;
};

// ---------- Profile completion ----------
// Same "checklist of weighted sections" approach as the Resume score, kept
// local to this page rather than reusing resumeFormat's export since it's
// scoring a different set of fields.
export const PROFILE_SCORE_SECTIONS = [
  { key: "name", label: "Full Name", weight: 15 },
  { key: "email", label: "Email", weight: 15 },
  { key: "avatar", label: "Profile Photo", weight: 10 },
  { key: "phone", label: "Phone", weight: 10 },
  { key: "collegeName", label: "College", weight: 10 },
  { key: "branch", label: "Branch", weight: 10 },
  { key: "academicYear", label: "Academic Year", weight: 10 },
  { key: "skills", label: "Skills", weight: 10 },
  { key: "github", label: "GitHub", weight: 5 },
  { key: "linkedin", label: "LinkedIn", weight: 5 },
];

export const getProfileCompletion = (profile) => {
  let score = 0;
  PROFILE_SCORE_SECTIONS.forEach(({ key, weight }) => {
    const value = profile[key];
    const done = key === "skills" ? Array.isArray(value) && value.length > 0 : Boolean(String(value || "").trim());
    if (done) score += weight;
  });
  return Math.round(score);
};

export const completionMeta = (percent) => {
  if (percent >= 85) return { label: "Profile looks great", className: "chip-easy" };
  if (percent >= 50) return { label: "Almost there", className: "chip-medium" };
  return { label: "Just getting started", className: "chip-hard" };
};
