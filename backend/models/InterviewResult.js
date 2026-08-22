import mongoose from "mongoose";
import { INTERVIEW_CATEGORIES, INTERVIEW_DIFFICULTIES } from "./InterviewQuestion.js";

// One answered question, snapshotted onto the result so it stays readable
// even if the underlying question bank changes later.
const interviewAnswerSchema = new mongoose.Schema(
  {
    question: { type: String, required: true, trim: true },
    answer: { type: String, trim: true, default: "" },
  },
  { _id: false }
);

const interviewResultSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    category: {
      type: String,
      enum: { values: INTERVIEW_CATEGORIES, message: "Category must be HR, Technical or Behavioral" },
      required: [true, "Category is required"],
    },
    difficulty: {
      type: String,
      enum: { values: INTERVIEW_DIFFICULTIES, message: "Difficulty must be Easy, Medium or Hard" },
      required: [true, "Difficulty is required"],
    },
    answers: {
      type: [interviewAnswerSchema],
      default: [],
    },
    // Scoring/feedback are plain fields for now — no AI evaluation wired up yet,
    // so callers may submit 0 / "" until that lands.
    score: { type: Number, default: 0, min: 0, max: 100 },
    feedback: { type: String, trim: true, default: "" },
    completedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

interviewResultSchema.index({ user: 1, completedAt: -1 });

const InterviewResult = mongoose.model("InterviewResult", interviewResultSchema);

export default InterviewResult;
