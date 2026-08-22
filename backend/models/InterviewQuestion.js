import mongoose from "mongoose";

export const INTERVIEW_CATEGORIES = ["HR", "Technical", "Behavioral"];
export const INTERVIEW_DIFFICULTIES = ["Easy", "Medium", "Hard"];

const interviewQuestionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, "Question text is required"],
      trim: true,
    },
    category: {
      type: String,
      enum: {
        values: INTERVIEW_CATEGORIES,
        message: "Category must be HR, Technical or Behavioral",
      },
      required: [true, "Category is required"],
      index: true,
    },
    difficulty: {
      type: String,
      enum: {
        values: INTERVIEW_DIFFICULTIES,
        message: "Difficulty must be Easy, Medium or Hard",
      },
      required: [true, "Difficulty is required"],
      index: true,
    },
    // Bullet points a strong answer is expected to touch on — shown as
    // interviewer-facing guidance (no AI scoring against these yet).
    expectedPoints: {
      type: [String],
      default: [],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

interviewQuestionSchema.index({ category: 1, difficulty: 1, isActive: 1 });

const InterviewQuestion = mongoose.model("InterviewQuestion", interviewQuestionSchema);

export default InterviewQuestion;
