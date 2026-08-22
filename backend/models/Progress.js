import mongoose from "mongoose";

// One document per student — backs the dashboard's readiness %, aptitude
// score, coding progress, mock interview count, resume score and streak.
const progressSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },

    aptitude: {
      quant: { type: Number, min: 0, max: 100, default: 0 },
      logical: { type: Number, min: 0, max: 100, default: 0 },
      verbal: { type: Number, min: 0, max: 100, default: 0 },
      dataInterpretation: { type: Number, min: 0, max: 100, default: 0 },
      testsTaken: { type: Number, default: 0 },
      lastTestDate: { type: Date },
    },

    coding: {
      totalProblems: { type: Number, default: 300 },
      easySolved: { type: Number, default: 0 },
      mediumSolved: { type: Number, default: 0 },
      hardSolved: { type: Number, default: 0 },
      lastSolvedDate: { type: Date },
    },

    mockInterviews: {
      averageScore: { type: Number, min: 0, max: 100, default: 0 },
      history: [
        {
          date: { type: Date, default: Date.now },
          score: { type: Number, min: 0, max: 100 },
          type: { type: String, trim: true, default: "Technical" },
          _id: false,
        },
      ],
    },

    resume: {
      score: { type: Number, min: 0, max: 100, default: 0 },
      atsScore: { type: Number, min: 0, max: 100, default: 0 },
      lastUpdated: { type: Date },
    },

    streak: {
      current: { type: Number, default: 0 },
      longest: { type: Number, default: 0 },
      lastActivityDate: { type: Date },
    },

    // Append-only log of things the student did — powers "Recent activity"
    // and the weekly practice-activity chart. Capped at 50 in the controller.
    activity: [
      {
        type: {
          type: String,
          enum: ["aptitude", "coding", "interview", "resume", "streak", "other"],
          required: true,
        },
        title: { type: String, required: true, trim: true },
        detail: { type: String, trim: true, default: "" },
        date: { type: Date, default: Date.now },
        _id: false,
      },
    ],

    // Snapshot of computed placement-readiness taken at most once per day,
    // so the dashboard can chart a real trend instead of a fabricated one.
    readinessHistory: [
      {
        date: { type: Date, default: Date.now },
        value: { type: Number, min: 0, max: 100 },
        _id: false,
      },
    ],
  },
  { timestamps: true }
);

const Progress = mongoose.model("Progress", progressSchema);

export default Progress;
