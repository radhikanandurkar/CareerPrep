import mongoose from "mongoose";

// Sub-schemas for the repeatable resume sections. None get their own _id
// exposed at the top level of each array item beyond Mongo's default,
// which the frontend can use as a stable React key once it's wired up.

const educationSchema = new mongoose.Schema(
  {
    college: { type: String, trim: true, required: [true, "College is required"] },
    degree: { type: String, trim: true, required: [true, "Degree is required"] },
    branch: { type: String, trim: true, required: [true, "Branch is required"] },
    year: { type: String, trim: true, required: [true, "Year is required"] },
    cgpa: { type: String, trim: true, default: "" },
  },
  { _id: true }
);

const projectSchema = new mongoose.Schema(
  {
    name: { type: String, trim: true, required: [true, "Project name is required"] },
    description: { type: String, trim: true, default: "" },
    technologies: { type: String, trim: true, default: "" },
  },
  { _id: true }
);

// Shared shape for both "Experience" and "Internships" — kept as two
// separate arrays (rather than one tagged array) to match the sections
// requested for the Resume model.
const workEntrySchema = new mongoose.Schema(
  {
    role: { type: String, trim: true, required: [true, "Role/title is required"] },
    organization: { type: String, trim: true, required: [true, "Organization is required"] },
    duration: { type: String, trim: true, default: "" },
    description: { type: String, trim: true, default: "" },
  },
  { _id: true }
);

const certificationSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, required: [true, "Certification title is required"] },
    issuer: { type: String, trim: true, default: "" },
    year: { type: String, trim: true, default: "" },
  },
  { _id: true }
);

const achievementSchema = new mongoose.Schema(
  {
    text: { type: String, trim: true, required: [true, "Achievement text is required"] },
  },
  { _id: true }
);

const resumeSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },

    personalInfo: {
      fullName: { type: String, trim: true, default: "" },
      email: { type: String, trim: true, lowercase: true, default: "" },
      phone: { type: String, trim: true, default: "" },
      location: { type: String, trim: true, default: "" },
      linkedin: { type: String, trim: true, default: "" },
      github: { type: String, trim: true, default: "" },
    },

    objective: { type: String, trim: true, default: "" },

    education: { type: [educationSchema], default: [] },
    skills: { type: [String], default: [] },
    projects: { type: [projectSchema], default: [] },
    experience: { type: [workEntrySchema], default: [] },
    internships: { type: [workEntrySchema], default: [] },
    certifications: { type: [certificationSchema], default: [] },
    achievements: { type: [achievementSchema], default: [] },
  },
  { timestamps: true }
);

const Resume = mongoose.model("Resume", resumeSchema);

export default Resume;
