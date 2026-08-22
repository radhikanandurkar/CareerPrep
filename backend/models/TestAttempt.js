import mongoose from "mongoose";

// Each question is snapshotted onto the attempt at start time. This keeps a
// student's result stable even if the underlying question bank changes
// later, and lets the API withhold `correctOption`/`explanation` from the
// in-progress payload without a second collection lookup.
const attemptQuestionSchema = new mongoose.Schema(
  {
    question: { type: mongoose.Schema.Types.ObjectId, ref: "Question", required: true },
    category: { type: String, required: true },
    difficulty: { type: String, required: true },
    passage: { type: String, default: "" },
    questionText: { type: String, required: true },
    options: [
      {
        label: { type: String, enum: ["A", "B", "C", "D"] },
        text: String,
        _id: false,
      },
    ],
    correctOption: { type: String, enum: ["A", "B", "C", "D"], required: true },
    explanation: { type: String, default: "" },
    marks: { type: Number, default: 1 },

    selectedOption: { type: String, enum: ["A", "B", "C", "D", null], default: null },
    isCorrect: { type: Boolean, default: null },
    markedForReview: { type: Boolean, default: false },
    timeSpentSeconds: { type: Number, default: 0 },
  },
  { _id: false }
);

const testAttemptSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    category: { type: String, required: true }, // one of the 4 categories, or "Mixed"
    difficulty: { type: String, required: true }, // Easy/Medium/Hard, or "Mixed"
    durationMinutes: { type: Number, required: true },
    totalQuestions: { type: Number, required: true },
    totalMarks: { type: Number, required: true },

    questions: [attemptQuestionSchema],

    status: { type: String, enum: ["in-progress", "submitted", "expired"], default: "in-progress", index: true },

    startedAt: { type: Date, default: Date.now },
    submittedAt: { type: Date },
    timeTakenSeconds: { type: Number, default: 0 },

    score: { type: Number, default: 0 },
    correctCount: { type: Number, default: 0 },
    wrongCount: { type: Number, default: 0 },
    unattemptedCount: { type: Number, default: 0 },
    accuracy: { type: Number, default: 0 }, // % of attempted questions answered correctly

    // Per-category accuracy within this attempt — used to update Progress
    // and shown on the result page's category breakdown.
    categoryBreakdown: [
      {
        category: String,
        total: Number,
        correct: Number,
        accuracy: Number,
        _id: false,
      },
    ],
  },
  { timestamps: true }
);

testAttemptSchema.methods.expiresAt = function () {
  return new Date(this.startedAt.getTime() + this.durationMinutes * 60 * 1000);
};

const TestAttempt = mongoose.model("TestAttempt", testAttemptSchema);

export default TestAttempt;
