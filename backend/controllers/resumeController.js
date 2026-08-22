import Resume from "../models/Resume.js";

// Only pass through fields the Resume schema actually knows about — the
// resume always belongs to req.user, never to whatever "user" the client
// might send. Only keys present on the request body get copied through, so
// PUT can be called with a partial payload without wiping other sections.
const RESUME_FIELDS = [
  "personalInfo",
  "objective",
  "education",
  "skills",
  "projects",
  "experience",
  "internships",
  "certifications",
  "achievements",
];

const pickResumeFields = (body = {}) => {
  const picked = {};
  for (const field of RESUME_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      picked[field] = body[field];
    }
  }
  return picked;
};

// @desc    Get the logged-in student's resume
// @route   GET /api/resume/me
// @access  Private
export const getMyResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ user: req.user._id });

    if (!resume) {
      return res.status(404).json({ message: "No resume found for this account yet" });
    }

    res.status(200).json(resume);
  } catch (error) {
    next(error);
  }
};

// @desc    Create the logged-in student's resume
// @route   POST /api/resume/me
// @access  Private
export const createResume = async (req, res, next) => {
  try {
    const existing = await Resume.findOne({ user: req.user._id });
    if (existing) {
      return res.status(409).json({ message: "A resume already exists for this account — use PUT to update it" });
    }

    const resume = await Resume.create({
      user: req.user._id,
      ...pickResumeFields(req.body),
    });

    res.status(201).json(resume);
  } catch (error) {
    next(error);
  }
};

// @desc    Update the logged-in student's resume
// @route   PUT /api/resume/me
// @access  Private
export const updateResume = async (req, res, next) => {
  try {
    const resume = await Resume.findOne({ user: req.user._id });
    if (!resume) {
      return res.status(404).json({ message: "No resume found for this account yet — create one first" });
    }

    Object.assign(resume, pickResumeFields(req.body));
    await resume.save();

    res.status(200).json(resume);
  } catch (error) {
    next(error);
  }
};
