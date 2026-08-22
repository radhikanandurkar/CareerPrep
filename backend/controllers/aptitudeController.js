import mongoose from "mongoose";
import Question, { APTITUDE_CATEGORIES, APTITUDE_DIFFICULTIES } from "../models/Question.js";
import TestAttempt from "../models/TestAttempt.js";
import Progress from "../models/Progress.js";

const CATEGORY_OPTIONS = [...APTITUDE_CATEGORIES, "Mixed"];
const DIFFICULTY_OPTIONS = [...APTITUDE_DIFFICULTIES, "Mixed"];

// Maps an aptitude category name to the field it lives under on
// Progress.aptitude.
const PROGRESS_FIELD = {
  Quantitative: "quant",
  "Logical Reasoning": "logical",
  Verbal: "verbal",
  "Data Interpretation": "dataInterpretation",
};

const clamp = (n, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(n)));
const isSameDay = (a, b) => a && b && new Date(a).toDateString() === new Date(b).toDateString();
const isYesterday = (date, ref) => {
  const y = new Date(ref);
  y.setDate(y.getDate() - 1);
  return isSameDay(date, y);
};

// Strips answer-revealing fields so an in-progress test never leaks the
// key to the client — used for start/resume responses.
const toClientQuestion = (q, index) => ({
  index,
  questionId: q.question,
  category: q.category,
  difficulty: q.difficulty,
  passage: q.passage,
  questionText: q.questionText,
  options: q.options,
  marks: q.marks,
  selectedOption: q.selectedOption,
  markedForReview: q.markedForReview,
});

const toClientAttempt = (attempt) => ({
  id: attempt._id,
  category: attempt.category,
  difficulty: attempt.difficulty,
  status: attempt.status,
  totalQuestions: attempt.totalQuestions,
  totalMarks: attempt.totalMarks,
  durationMinutes: attempt.durationMinutes,
  startedAt: attempt.startedAt,
  expiresAt: attempt.expiresAt(),
  questions: attempt.questions.map(toClientQuestion),
});

// @desc    Question-bank availability, grouped by category + difficulty —
//          lets the frontend disable combinations with too few questions.
// @route   GET /api/aptitude/meta
// @access  Private
export const getAptitudeMeta = async (req, res, next) => {
  try {
    const counts = await Question.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: { category: "$category", difficulty: "$difficulty" }, count: { $sum: 1 } } },
    ]);

    const grid = {};
    APTITUDE_CATEGORIES.forEach((cat) => {
      grid[cat] = { Easy: 0, Medium: 0, Hard: 0, total: 0 };
    });
    counts.forEach(({ _id, count }) => {
      if (!grid[_id.category]) return;
      grid[_id.category][_id.difficulty] = count;
      grid[_id.category].total += count;
    });

    res.status(200).json({
      categories: APTITUDE_CATEGORIES,
      difficulties: APTITUDE_DIFFICULTIES,
      availability: grid,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Start a new aptitude test — pulls a random question set and
//          creates the attempt document that backs the whole session.
// @route   POST /api/aptitude/tests
// @access  Private
export const startTest = async (req, res, next) => {
  try {
    const { category = "Mixed", difficulty = "Mixed" } = req.body;
    const numQuestions = clamp(parseInt(req.body.numQuestions, 10) || 10, 5, 30);
    const requestedDuration = parseInt(req.body.durationMinutes, 10);

    if (!CATEGORY_OPTIONS.includes(category)) {
      return res.status(400).json({ message: `category must be one of ${CATEGORY_OPTIONS.join(", ")}` });
    }
    if (!DIFFICULTY_OPTIONS.includes(difficulty)) {
      return res.status(400).json({ message: `difficulty must be one of ${DIFFICULTY_OPTIONS.join(", ")}` });
    }

    const match = { isActive: true };
    if (category !== "Mixed") match.category = category;
    if (difficulty !== "Mixed") match.difficulty = difficulty;

    const pool = await Question.aggregate([{ $match: match }, { $sample: { size: numQuestions } }]);

    if (pool.length === 0) {
      return res.status(404).json({ message: "No questions are available for this category/difficulty yet." });
    }

    // Roughly 72 seconds per question by default, so the timer scales with
    // however many questions were actually available.
    const durationMinutes = clamp(
      Number.isFinite(requestedDuration) && requestedDuration > 0
        ? requestedDuration
        : Math.round((pool.length * 72) / 60),
      3,
      90
    );

    const totalMarks = pool.reduce((sum, q) => sum + (q.marks || 1), 0);

    const attempt = await TestAttempt.create({
      user: req.user._id,
      category,
      difficulty,
      durationMinutes,
      totalQuestions: pool.length,
      totalMarks,
      questions: pool.map((q) => ({
        question: q._id,
        category: q.category,
        difficulty: q.difficulty,
        passage: q.passage,
        questionText: q.questionText,
        options: q.options,
        correctOption: q.correctOption,
        explanation: q.explanation,
        marks: q.marks || 1,
      })),
    });

    res.status(201).json(toClientAttempt(attempt));
  } catch (error) {
    next(error);
  }
};

// Shared lookup: fetch an attempt owned by the logged-in user, 404 if
// missing/not theirs so one student can never poke at another's test.
const findOwnedAttempt = async (req) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  return TestAttempt.findOne({ _id: id, user: req.user._id });
};

// Auto-expires an in-progress attempt whose timer has run out, grading it
// exactly as a submit would with whatever answers were saved so far.
const autoExpireIfNeeded = async (attempt) => {
  if (attempt.status === "in-progress" && new Date() > attempt.expiresAt()) {
    gradeAttempt(attempt, "expired");
    await attempt.save();
  }
  return attempt;
};

// @desc    Resume/view an attempt (for refresh-safe test taking)
// @route   GET /api/aptitude/tests/:id
// @access  Private
export const getTest = async (req, res, next) => {
  try {
    const attempt = await findOwnedAttempt(req);
    if (!attempt) return res.status(404).json({ message: "Test attempt not found" });

    await autoExpireIfNeeded(attempt);

    if (attempt.status !== "in-progress") {
      return res.status(200).json({ ...toClientAttempt(attempt), status: attempt.status, redirectToResult: true });
    }

    res.status(200).json(toClientAttempt(attempt));
  } catch (error) {
    next(error);
  }
};

// @desc    Autosave a single answer / navigation state while taking a test
// @route   PATCH /api/aptitude/tests/:id/answer
// @access  Private
export const saveAnswer = async (req, res, next) => {
  try {
    const attempt = await findOwnedAttempt(req);
    if (!attempt) return res.status(404).json({ message: "Test attempt not found" });

    await autoExpireIfNeeded(attempt);
    if (attempt.status !== "in-progress") {
      return res.status(409).json({ message: "This test has already ended.", status: attempt.status });
    }

    const { questionId, selectedOption, markedForReview, timeSpentSeconds } = req.body;
    const q = attempt.questions.find((entry) => String(entry.question) === String(questionId));
    if (!q) return res.status(404).json({ message: "Question not found in this attempt" });

    if (selectedOption !== undefined) {
      q.selectedOption = selectedOption === null || selectedOption === "" ? null : selectedOption;
    }
    if (markedForReview !== undefined) q.markedForReview = Boolean(markedForReview);
    if (typeof timeSpentSeconds === "number") q.timeSpentSeconds += Math.max(0, timeSpentSeconds);

    await attempt.save();

    const answeredCount = attempt.questions.filter((entry) => entry.selectedOption).length;
    res.status(200).json({ ok: true, answeredCount, totalQuestions: attempt.totalQuestions });
  } catch (error) {
    next(error);
  }
};

// Scores every question, fills correctness, and rolls up totals + a
// per-category breakdown. Mutates `attempt` in place; caller saves it.
const gradeAttempt = (attempt, status = "submitted") => {
  let score = 0;
  let correctCount = 0;
  let wrongCount = 0;
  let unattemptedCount = 0;
  const byCategory = {};

  attempt.questions.forEach((q) => {
    if (!byCategory[q.category]) byCategory[q.category] = { total: 0, correct: 0 };
    byCategory[q.category].total += 1;

    if (!q.selectedOption) {
      unattemptedCount += 1;
      q.isCorrect = null;
      return;
    }
    const correct = q.selectedOption === q.correctOption;
    q.isCorrect = correct;
    if (correct) {
      correctCount += 1;
      score += q.marks || 1;
      byCategory[q.category].correct += 1;
    } else {
      wrongCount += 1;
    }
  });

  const attempted = correctCount + wrongCount;

  attempt.status = status;
  attempt.submittedAt = new Date();
  attempt.timeTakenSeconds = Math.round((attempt.submittedAt - attempt.startedAt) / 1000);
  attempt.score = score;
  attempt.correctCount = correctCount;
  attempt.wrongCount = wrongCount;
  attempt.unattemptedCount = unattemptedCount;
  attempt.accuracy = attempted ? clamp((correctCount / attempted) * 100) : 0;
  attempt.categoryBreakdown = Object.entries(byCategory).map(([category, v]) => ({
    category,
    total: v.total,
    correct: v.correct,
    accuracy: v.total ? clamp((v.correct / v.total) * 100) : 0,
  }));

  return attempt;
};

// Blends this attempt's per-category accuracy into the student's running
// Progress score (EMA, so one bad test doesn't wipe out a strong history),
// bumps testsTaken/lastTestDate, logs activity, and updates the streak.
const syncProgress = async (userId, attempt) => {
  let progress = await Progress.findOne({ user: userId });
  if (!progress) progress = await Progress.create({ user: userId });

  attempt.categoryBreakdown.forEach(({ category, accuracy }) => {
    const field = PROGRESS_FIELD[category];
    if (!field) return;
    const previous = progress.aptitude[field] || 0;
    progress.aptitude[field] = clamp(previous * 0.6 + accuracy * 0.4);
  });

  progress.aptitude.testsTaken += 1;
  progress.aptitude.lastTestDate = attempt.submittedAt;

  progress.activity.unshift({
    type: "aptitude",
    title: `${attempt.category} aptitude test — ${attempt.score}/${attempt.totalMarks}`,
    detail: `${attempt.accuracy}% accuracy · ${attempt.correctCount}/${attempt.totalQuestions} correct`,
    date: attempt.submittedAt,
  });
  if (progress.activity.length > 50) progress.activity = progress.activity.slice(0, 50);

  const today = attempt.submittedAt;
  if (!isSameDay(progress.streak.lastActivityDate, today)) {
    progress.streak.current = isYesterday(progress.streak.lastActivityDate, today) ? progress.streak.current + 1 : 1;
    progress.streak.longest = Math.max(progress.streak.longest, progress.streak.current);
    progress.streak.lastActivityDate = today;
  }

  await progress.save();
};

// @desc    Submit a test — grades it, updates Progress, returns the result
// @route   POST /api/aptitude/tests/:id/submit
// @access  Private
export const submitTest = async (req, res, next) => {
  try {
    const attempt = await findOwnedAttempt(req);
    if (!attempt) return res.status(404).json({ message: "Test attempt not found" });

    if (attempt.status !== "in-progress") {
      return res.status(200).json(buildResultPayload(attempt));
    }

    // Accept a final batch of answers so the client can sync state once on
    // submit instead of round-tripping every click through saveAnswer.
    const finalAnswers = Array.isArray(req.body.answers) ? req.body.answers : [];
    finalAnswers.forEach(({ questionId, selectedOption, markedForReview }) => {
      const q = attempt.questions.find((entry) => String(entry.question) === String(questionId));
      if (!q) return;
      if (selectedOption !== undefined) q.selectedOption = selectedOption || null;
      if (markedForReview !== undefined) q.markedForReview = Boolean(markedForReview);
    });

    gradeAttempt(attempt, "submitted");
    await attempt.save();
    await syncProgress(req.user._id, attempt);

    res.status(200).json(buildResultPayload(attempt));
  } catch (error) {
    next(error);
  }
};

const buildResultPayload = (attempt) => ({
  id: attempt._id,
  category: attempt.category,
  difficulty: attempt.difficulty,
  status: attempt.status,
  totalQuestions: attempt.totalQuestions,
  totalMarks: attempt.totalMarks,
  score: attempt.score,
  correctCount: attempt.correctCount,
  wrongCount: attempt.wrongCount,
  unattemptedCount: attempt.unattemptedCount,
  accuracy: attempt.accuracy,
  timeTakenSeconds: attempt.timeTakenSeconds,
  durationMinutes: attempt.durationMinutes,
  submittedAt: attempt.submittedAt,
  categoryBreakdown: attempt.categoryBreakdown,
  questions: attempt.questions.map((q, index) => ({
    index,
    questionId: q.question,
    category: q.category,
    difficulty: q.difficulty,
    passage: q.passage,
    questionText: q.questionText,
    options: q.options,
    marks: q.marks,
    correctOption: q.correctOption,
    explanation: q.explanation,
    selectedOption: q.selectedOption,
    isCorrect: q.isCorrect,
    markedForReview: q.markedForReview,
  })),
});

// @desc    Fetch the full result (with answer key + explanations) of a
//          submitted/expired attempt
// @route   GET /api/aptitude/tests/:id/result
// @access  Private
export const getResult = async (req, res, next) => {
  try {
    const attempt = await findOwnedAttempt(req);
    if (!attempt) return res.status(404).json({ message: "Test attempt not found" });

    await autoExpireIfNeeded(attempt);
    if (attempt.status === "in-progress") {
      return res.status(409).json({ message: "This test hasn't been submitted yet." });
    }

    res.status(200).json(buildResultPayload(attempt));
  } catch (error) {
    next(error);
  }
};

// @desc    List the logged-in student's past attempts (most recent first)
// @route   GET /api/aptitude/tests
// @access  Private
export const getHistory = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);

    const query = { user: req.user._id, status: { $ne: "in-progress" } };
    const [attempts, total] = await Promise.all([
      TestAttempt.find(query)
        .sort({ submittedAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .select("category difficulty status score totalMarks accuracy correctCount totalQuestions submittedAt timeTakenSeconds"),
      TestAttempt.countDocuments(query),
    ]);

    res.status(200).json({ attempts, page, limit, total, pages: Math.max(Math.ceil(total / limit), 1) });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a question (question-bank management)
// @route   POST /api/aptitude/questions
// @access  Private/Admin
export const createQuestion = async (req, res, next) => {
  try {
    const question = await Question.create(req.body);
    res.status(201).json(question);
  } catch (error) {
    next(error);
  }
};

// @desc    List questions in the bank, filterable by category/difficulty
// @route   GET /api/aptitude/questions
// @access  Private/Admin
export const getQuestions = async (req, res, next) => {
  try {
    const { category, difficulty } = req.query;
    const match = {};
    if (category) match.category = category;
    if (difficulty) match.difficulty = difficulty;

    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 20, 1), 100);

    const [questions, total] = await Promise.all([
      Question.find(match)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Question.countDocuments(match),
    ]);

    res.status(200).json({ questions, page, limit, total, pages: Math.max(Math.ceil(total / limit), 1) });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a question
// @route   PUT /api/aptitude/questions/:id
// @access  Private/Admin
export const updateQuestion = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(404).json({ message: "Question not found" });

    const question = await Question.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    if (!question) return res.status(404).json({ message: "Question not found" });

    res.status(200).json(question);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a question
// @route   DELETE /api/aptitude/questions/:id
// @access  Private/Admin
export const deleteQuestion = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return res.status(404).json({ message: "Question not found" });

    const question = await Question.findByIdAndDelete(id);
    if (!question) return res.status(404).json({ message: "Question not found" });

    res.status(200).json({ message: "Question deleted successfully" });
  } catch (error) {
    next(error);
  }
};
