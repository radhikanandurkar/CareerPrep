import mongoose from "mongoose";
import CodingProblem from "../models/CodingProblem.js";
import SolvedProblem from "../models/SolvedProblem.js";

// Resolves the same way getCodingProblemById does — accepts either a Mongo
// _id or a slug (e.g. "two-sum") so this matches whichever the frontend has.
const resolveProblem = async (id) => {
  return mongoose.Types.ObjectId.isValid(id)
    ? CodingProblem.findOne({ _id: id, isActive: true })
    : CodingProblem.findOne({ slug: id.toLowerCase(), isActive: true });
};

// @desc    Mark a coding problem as solved for the logged-in student
// @route   POST /api/coding/:id/solve
// @access  Private
export const markProblemSolved = async (req, res, next) => {
  try {
    const problem = await resolveProblem(req.params.id);
    if (!problem) {
      return res.status(404).json({ message: "Coding problem not found" });
    }

    // Upsert so re-marking an already-solved problem is a harmless no-op
    const solved = await SolvedProblem.findOneAndUpdate(
      { user: req.user._id, problem: problem._id },
      { $setOnInsert: { user: req.user._id, problem: problem._id, solvedAt: new Date() } },
      { new: true, upsert: true }
    );

    res.status(200).json({ solved: true, problemId: problem._id, slug: problem.slug, solvedAt: solved.solvedAt });
  } catch (error) {
    next(error);
  }
};

// @desc    Unmark a coding problem as solved for the logged-in student
// @route   DELETE /api/coding/:id/solve
// @access  Private
export const unmarkProblemSolved = async (req, res, next) => {
  try {
    const problem = await resolveProblem(req.params.id);
    if (!problem) {
      return res.status(404).json({ message: "Coding problem not found" });
    }

    await SolvedProblem.findOneAndDelete({ user: req.user._id, problem: problem._id });

    res.status(200).json({ solved: false, problemId: problem._id, slug: problem.slug });
  } catch (error) {
    next(error);
  }
};

// @desc    Check whether the logged-in student has solved a specific problem
// @route   GET /api/coding/:id/solved
// @access  Private
export const checkProblemSolved = async (req, res, next) => {
  try {
    const problem = await resolveProblem(req.params.id);
    if (!problem) {
      return res.status(404).json({ message: "Coding problem not found" });
    }

    const solved = await SolvedProblem.findOne({ user: req.user._id, problem: problem._id });

    res.status(200).json({
      solved: !!solved,
      problemId: problem._id,
      slug: problem.slug,
      solvedAt: solved?.solvedAt || null,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get the logged-in student's solved problems + overall progress stats
// @route   GET /api/coding/progress
// @access  Private
export const getSolvedProblems = async (req, res, next) => {
  try {
    const [solvedDocs, total] = await Promise.all([
      SolvedProblem.find({ user: req.user._id })
        .sort({ solvedAt: -1 })
        .populate("problem", "title slug category difficulty"),
      CodingProblem.countDocuments({ isActive: true }),
    ]);

    // Populated problem can be null if it was deleted/deactivated after being solved
    const problems = solvedDocs.filter((doc) => doc.problem).map((doc) => ({
      ...doc.problem.toObject(),
      solvedAt: doc.solvedAt,
    }));

    const solved = problems.length;
    const remaining = Math.max(total - solved, 0);
    const percentage = total > 0 ? Math.round((solved / total) * 100) : 0;

    res.status(200).json({ problems, total, solved, remaining, percentage });
  } catch (error) {
    next(error);
  }
};
