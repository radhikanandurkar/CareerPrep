import mongoose from "mongoose";

const companySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Company name is required"],
      trim: true,
      unique: true,
      maxlength: [100, "Company name cannot exceed 100 characters"],
    },
    logo: {
      type: String,
      trim: true,
      // Falls back to a generated avatar on the frontend when empty
      default: "",
    },
    description: {
      type: String,
      required: [true, "Company description is required"],
      trim: true,
    },
    industry: {
      type: String,
      required: [true, "Industry is required"],
      trim: true,
    },
    location: {
      type: String,
      required: [true, "Location is required"],
      trim: true,
    },
    eligibility: {
      branches: {
        type: [String],
        default: [],
        // Empty array = open to all branches
      },
      maxBacklogs: {
        type: Number,
        default: 0,
        min: 0,
      },
      graduationYears: {
        type: [Number],
        default: [],
      },
    },
    minimumCGPA: {
      type: Number,
      required: [true, "Minimum CGPA is required"],
      min: [0, "CGPA cannot be negative"],
      max: [10, "CGPA cannot exceed 10"],
    },
    skills: {
      type: [String],
      default: [],
    },
    package: {
      min: {
        type: Number,
        required: [true, "Minimum package (CTC) is required"],
        min: 0,
      },
      max: {
        type: Number,
        required: [true, "Maximum package (CTC) is required"],
        min: 0,
      },
      currency: {
        type: String,
        default: "LPA",
      },
    },
    selectionRounds: {
      type: [String],
      default: [],
    },
    difficulty: {
      type: String,
      enum: {
        values: ["Easy", "Medium", "Hard"],
        message: "Difficulty must be Easy, Medium or Hard",
      },
      required: [true, "Difficulty is required"],
    },
    status: {
      type: String,
      enum: ["Upcoming", "Ongoing", "Closed"],
      default: "Upcoming",
    },
    website: {
      type: String,
      trim: true,
      default: "",
    },
    driveDate: {
      type: Date,
    },
    openPositions: {
      type: Number,
      min: 0,
      default: 0,
    },
  },
  { timestamps: true }
);

// Supports fast partial-text search across the fields recruiters/students search by
companySchema.index({
  name: "text",
  description: "text",
  industry: "text",
  skills: "text",
});

// Common filter/sort paths
companySchema.index({ industry: 1 });
companySchema.index({ location: 1 });
companySchema.index({ difficulty: 1 });
companySchema.index({ "package.max": 1 });
companySchema.index({ minimumCGPA: 1 });

const Company = mongoose.model("Company", companySchema);

export default Company;
