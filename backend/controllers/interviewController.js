import mongoose from "mongoose";
import InterviewQuestion, { INTERVIEW_CATEGORIES, INTERVIEW_DIFFICULTIES } from "../models/InterviewQuestion.js";
import InterviewResult from "../models/InterviewResult.js";

// @desc    List interview questions, optionally filtered by ?category= and/or ?difficulty=
// @route   GET /api/interview/questions
// @access  Public
export const getInterviewQuestions = async (req, res, next) => {
  try {
    const match = { isActive: true };
    const { category, difficulty } = req.query;

    if (category) {
      if (!INTERVIEW_CATEGORIES.includes(category)) {
        return res.status(400).json({ message: "Category must be HR, Technical or Behavioral" });
      }
      match.category = category;
    }

    if (difficulty) {
      if (!INTERVIEW_DIFFICULTIES.includes(difficulty)) {
        return res.status(400).json({ message: "Difficulty must be Easy, Medium or Hard" });
      }
      match.difficulty = difficulty;
    }

    const questions = await InterviewQuestion.find(match).sort({ category: 1, difficulty: 1, createdAt: 1 });

    res.status(200).json({ questions, total: questions.length });
  } catch (error) {
    next(error);
  }
};

// @desc    Get interview questions for one category + difficulty combination
// @route   GET /api/interview/questions/:category/:difficulty
// @access  Public
export const getInterviewQuestionsByCategoryAndDifficulty = async (req, res, next) => {
  try {
    const { category, difficulty } = req.params;

    if (!INTERVIEW_CATEGORIES.includes(category)) {
      return res.status(400).json({ message: "Category must be HR, Technical or Behavioral" });
    }
    if (!INTERVIEW_DIFFICULTIES.includes(difficulty)) {
      return res.status(400).json({ message: "Difficulty must be Easy, Medium or Hard" });
    }

    const questions = await InterviewQuestion.find({ category, difficulty, isActive: true }).sort({ createdAt: 1 });

    res.status(200).json({ category, difficulty, questions, total: questions.length });
  } catch (error) {
    next(error);
  }
};

// @desc    Save a completed mock interview session for the logged-in student
// @route   POST /api/interview/results
// @access  Private
export const createInterviewResult = async (req, res, next) => {
  try {
    const { category, difficulty, answers, score, feedback, completedAt } = req.body;

    if (!INTERVIEW_CATEGORIES.includes(category)) {
      return res.status(400).json({ message: "Category must be HR, Technical or Behavioral" });
    }
    if (!INTERVIEW_DIFFICULTIES.includes(difficulty)) {
      return res.status(400).json({ message: "Difficulty must be Easy, Medium or Hard" });
    }

    const cleanAnswers = Array.isArray(answers)
      ? answers
          .filter((a) => a && typeof a.question === "string")
          .map((a) => ({ question: a.question, answer: typeof a.answer === "string" ? a.answer : "" }))
      : [];

    const result = await InterviewResult.create({
      user: req.user._id,
      category,
      difficulty,
      answers: cleanAnswers,
      score: typeof score === "number" && !Number.isNaN(score) ? score : 0,
      feedback: typeof feedback === "string" ? feedback : "",
      completedAt: completedAt ? new Date(completedAt) : new Date(),
    });

    res.status(201).json(result);
  } catch (error) {
    next(error);
  }
};

// @desc    Get the logged-in student's past mock interview results
// @route   GET /api/interview/results
// @access  Private
export const getMyInterviewResults = async (req, res, next) => {
  try {
    const results = await InterviewResult.find({ user: req.user._id }).sort({ completedAt: -1 });
    res.status(200).json({ results, total: results.length });
  } catch (error) {
    next(error);
  }
};

// ---------------------------------------------------------------------------
// Question-bank management — admin only. Mirrors the same create/update/
// delete pattern already used for aptitude questions and coding problems.
// ---------------------------------------------------------------------------

// @desc    Create an interview question
// @route   POST /api/interview/questions
// @access  Private/Admin
export const createInterviewQuestion = async (req, res, next) => {
  try {
    const question = await InterviewQuestion.create(req.body);
    res.status(201).json(question);
  } catch (error) {
    next(error);
  }
};

// @desc    Update an interview question
// @route   PUT /api/interview/questions/:id
// @access  Private/Admin
export const updateInterviewQuestion = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: "Interview question not found" });
    }

    const question = await InterviewQuestion.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!question) return res.status(404).json({ message: "Interview question not found" });

    res.status(200).json(question);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete an interview question
// @route   DELETE /api/interview/questions/:id
// @access  Private/Admin
export const deleteInterviewQuestion = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: "Interview question not found" });
    }

    const question = await InterviewQuestion.findByIdAndDelete(id);
    if (!question) return res.status(404).json({ message: "Interview question not found" });

    res.status(200).json({ message: "Interview question deleted successfully" });
  } catch (error) {
    next(error);
  }
};
