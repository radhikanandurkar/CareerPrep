import User from "../models/User.js";

// Fields the Profile page is allowed to edit. Deliberately excludes
// password, role, and graduationYear (registration-time fields not part of
// this page) so a profile update can never touch anything auth-related.
const EDITABLE_FIELDS = [
  "name",
  "email",
  "phone",
  "collegeName",
  "branch",
  "academicYear",
  "skills",
  "github",
  "linkedin",
  "avatar",
];

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const URL_REGEX = /^https?:\/\/[^\s]+\.[^\s]+$/i;
const ACADEMIC_YEARS = ["1st Year", "2nd Year", "3rd Year", "4th Year", "Final Year", "Graduated"];

// Validates only whichever editable fields are actually present in the
// request body, so a partial save (e.g. just skills) never gets rejected
// for fields it didn't touch. Returns a single { message } error or null.
const validateProfileUpdate = (body) => {
  if (Object.prototype.hasOwnProperty.call(body, "name")) {
    const name = String(body.name || "").trim();
    if (!name) return "Full name is required";
    if (name.length < 2 || name.length > 80) return "Full name must be between 2 and 80 characters";
  }

  if (Object.prototype.hasOwnProperty.call(body, "email")) {
    const email = String(body.email || "").trim();
    if (!email) return "Email is required";
    if (!EMAIL_REGEX.test(email)) return "Enter a valid email address";
  }

  if (Object.prototype.hasOwnProperty.call(body, "collegeName")) {
    if (!String(body.collegeName || "").trim()) return "College name is required";
  }

  if (Object.prototype.hasOwnProperty.call(body, "branch")) {
    if (!String(body.branch || "").trim()) return "Branch is required";
  }

  if (Object.prototype.hasOwnProperty.call(body, "academicYear")) {
    const year = String(body.academicYear || "").trim();
    if (year && !ACADEMIC_YEARS.includes(year)) {
      return `Academic year must be one of ${ACADEMIC_YEARS.join(", ")}`;
    }
  }

  if (Object.prototype.hasOwnProperty.call(body, "phone")) {
    const phone = String(body.phone || "").trim();
    if (phone && !/^[+]?[\d\s()-]{7,15}$/.test(phone)) return "Enter a valid phone number";
  }

  if (Object.prototype.hasOwnProperty.call(body, "github")) {
    const github = String(body.github || "").trim();
    if (github && !URL_REGEX.test(github)) return "Enter a full GitHub URL (https://...)";
  }

  if (Object.prototype.hasOwnProperty.call(body, "linkedin")) {
    const linkedin = String(body.linkedin || "").trim();
    if (linkedin && !URL_REGEX.test(linkedin)) return "Enter a full LinkedIn URL (https://...)";
  }

  if (Object.prototype.hasOwnProperty.call(body, "avatar")) {
    const avatar = String(body.avatar || "").trim();
    if (avatar && !URL_REGEX.test(avatar)) return "Enter a full image URL (https://...)";
  }

  if (Object.prototype.hasOwnProperty.call(body, "skills")) {
    if (!Array.isArray(body.skills)) return "Skills must be a list";
    if (body.skills.length > 40) return "You can list up to 40 skills";
  }

  return null;
};

// Only copies through keys that were actually sent, so a partial PUT never
// wipes out fields the client didn't include.
const pickProfileFields = (body = {}) => {
  const picked = {};
  for (const field of EDITABLE_FIELDS) {
    if (!Object.prototype.hasOwnProperty.call(body, field)) continue;

    if (field === "skills") {
      picked.skills = [...new Set(body.skills.map((s) => String(s).trim()).filter(Boolean))];
    } else if (field === "email") {
      picked.email = String(body.email).trim().toLowerCase();
    } else {
      picked[field] = typeof body[field] === "string" ? body[field].trim() : body[field];
    }
  }
  return picked;
};

// @desc    Get the logged-in student's full profile
// @route   GET /api/profile/me
// @access  Private
export const getMyProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};

// @desc    Update the logged-in student's profile
// @route   PUT /api/profile/me
// @access  Private
export const updateMyProfile = async (req, res, next) => {
  try {
    const validationError = validateProfileUpdate(req.body || {});
    if (validationError) {
      return res.status(400).json({ message: validationError });
    }

    const updates = pickProfileFields(req.body);

    if (updates.email) {
      const existing = await User.findOne({ email: updates.email, _id: { $ne: req.user._id } });
      if (existing) {
        return res.status(400).json({ message: "That email is already in use by another account" });
      }
    }

    const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json(user);
  } catch (error) {
    next(error);
  }
};
