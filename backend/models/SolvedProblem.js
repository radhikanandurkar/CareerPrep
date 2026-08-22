import mongoose from "mongoose";

// One document per (user, problem) pair — marks that a student has solved a
// given coding problem. Kept as its own collection (rather than folded into
// the Dashboard's Progress model) so the Coding module's progress tracking
// can be added without touching Progress.js or the dashboard it powers.
const solvedProblemSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    problem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "CodingProblem",
      required: true,
    },
    solvedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// A student can only mark a given problem solved once — re-marking is a no-op upsert
solvedProblemSchema.index({ user: 1, problem: 1 }, { unique: true });

const SolvedProblem = mongoose.model("SolvedProblem", solvedProblemSchema);

export default SolvedProblem;
