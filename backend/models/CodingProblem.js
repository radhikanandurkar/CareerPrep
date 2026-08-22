import mongoose from "mongoose";

export const CODING_CATEGORIES = [
  "Array",
  "String",
  "Linked List",
  "Stack & Queue",
  "Tree",
  "Graph",
  "Dynamic Programming",
  "Recursion & Backtracking",
  "Greedy",
  "Sorting & Searching",
  "Hashing",
  "Math",
];

export const CODING_DIFFICULTIES = ["Easy", "Medium", "Hard"];

// One worked example shown on the problem details page (input/output/explanation)
const exampleSchema = new mongoose.Schema(
  {
    input: { type: String, required: true, trim: true },
    output: { type: String, required: true, trim: true },
    explanation: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

// Editorial-style writeup — no compiler/judge yet, just a text approach + complexities
const solutionSchema = new mongoose.Schema(
  {
    approach: { type: String, trim: true, default: "" },
    timeComplexity: { type: String, trim: true, default: "" },
    spaceComplexity: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const codingProblemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Problem title is required"],
      trim: true,
      unique: true,
      maxlength: [150, "Title cannot exceed 150 characters"],
    },
    // URL-friendly identifier (e.g. "two-sum") — lets the frontend link to
    // problems the same way it already does with its local mock data.
    slug: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
    },
    description: {
      type: String,
      required: [true, "A short card description is required"],
      trim: true,
    },
    statement: {
      type: String,
      required: [true, "The full problem statement is required"],
      trim: true,
    },
    category: {
      type: String,
      enum: {
        values: CODING_CATEGORIES,
        message: "Invalid category",
      },
      required: [true, "Category is required"],
    },
    difficulty: {
      type: String,
      enum: {
        values: CODING_DIFFICULTIES,
        message: "Difficulty must be Easy, Medium or Hard",
      },
      required: [true, "Difficulty is required"],
    },
    tags: {
      type: [String],
      default: [],
    },
    estimatedMinutes: {
      type: Number,
      required: [true, "Estimated time (minutes) is required"],
      min: [1, "Estimated time must be at least 1 minute"],
    },
    acceptanceRate: {
      type: Number,
      required: [true, "Acceptance rate is required"],
      min: [0, "Acceptance rate cannot be negative"],
      max: [100, "Acceptance rate cannot exceed 100"],
    },
    companies: {
      type: [String],
      default: [],
    },
    examples: {
      type: [exampleSchema],
      default: [],
    },
    constraints: {
      type: [String],
      default: [],
    },
    solution: {
      type: solutionSchema,
      default: () => ({}),
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

// Auto-derive the slug from the title whenever it's missing or the title changes
codingProblemSchema.pre("validate", function generateSlug(next) {
  if (this.title && (!this.slug || this.isModified("title"))) {
    this.slug = this.title
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  }
  next();
});

// Supports fast partial-text search across the fields students search by
codingProblemSchema.index({
  title: "text",
  description: "text",
  tags: "text",
  companies: "text",
});

// Common filter/sort paths
codingProblemSchema.index({ category: 1 });
codingProblemSchema.index({ difficulty: 1 });
codingProblemSchema.index({ category: 1, difficulty: 1, isActive: 1 });

const CodingProblem = mongoose.model("CodingProblem", codingProblemSchema);

export default CodingProblem;
