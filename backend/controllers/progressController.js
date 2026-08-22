import Progress from "../models/Progress.js";
import TestAttempt from "../models/TestAttempt.js";
import SolvedProblem from "../models/SolvedProblem.js";
import CodingProblem from "../models/CodingProblem.js";
import InterviewResult from "../models/InterviewResult.js";
import Resume from "../models/Resume.js";

// ---------------------------------------------------------------------------
// This controller is the single read model for the Dashboard + Progress
// pages. It does NOT keep its own copy of aptitude/coding/interview/resume
// numbers - those already live in TestAttempt, SolvedProblem, CodingProblem,
// InterviewResult and Resume (each module's own source of truth). Every
// figure below is computed live from those collections on each request, so
// the numbers can never drift out of sync with what a student actually did.
//
// The Progress model is only used for the one thing that has no other home:
// a once-per-day snapshot of the computed readiness score, so the trend
// chart can show real history instead of a fabricated line.
// ---------------------------------------------------------------------------

const clamp = (n, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(n)));
const isSameDay = (a, b) => a && b && new Date(a).toDateString() === new Date(b).toDateString();
const dayKey = (d) => new Date(d).toDateString();
const startOfDay = (d) => {
  const copy = new Date(d);
  copy.setHours(0, 0, 0, 0);
  return copy;
};

// Maps an aptitude question/attempt category to the field the frontend
// charts expect (see AptitudeBreakdownChart / Progress.jsx).
const APTITUDE_FIELD_BY_CATEGORY = {
  Quantitative: "quant",
  "Logical Reasoning": "logical",
  Verbal: "verbal",
  "Data Interpretation": "dataInterpretation",
};

// ---------- Aptitude (from TestAttempt) ----------
const getAptitudeStats = async (userId) => {
  const attempts = await TestAttempt.find({ user: userId, status: { $ne: "in-progress" } })
    .select("category difficulty score totalMarks accuracy correctCount totalQuestions submittedAt categoryBreakdown")
    .sort({ submittedAt: -1 });

  const sums = { quant: 0, logical: 0, verbal: 0, dataInterpretation: 0 };
  const counts = { quant: 0, logical: 0, verbal: 0, dataInterpretation: 0 };

  attempts.forEach((attempt) => {
    (attempt.categoryBreakdown || []).forEach(({ category, accuracy }) => {
      const field = APTITUDE_FIELD_BY_CATEGORY[category];
      if (!field) return;
      sums[field] += accuracy;
      counts[field] += 1;
    });
  });

  const avg = (field) => (counts[field] ? clamp(sums[field] / counts[field]) : 0);
  const quant = avg("quant");
  const logical = avg("logical");
  const verbal = avg("verbal");
  const dataInterpretation = avg("dataInterpretation");
  const score = clamp((quant + logical + verbal + dataInterpretation) / 4);

  const events = attempts.map((attempt) => ({
    type: "aptitude",
    title: `${attempt.category} aptitude test - ${attempt.score}/${attempt.totalMarks}`,
    detail: `${attempt.accuracy}% accuracy - ${attempt.correctCount}/${attempt.totalQuestions} correct`,
    date: attempt.submittedAt,
  }));

  return {
    score,
    quant,
    logical,
    verbal,
    dataInterpretation,
    testsTaken: attempts.length,
    lastTestDate: attempts[0]?.submittedAt || null,
    events,
  };
};

// ---------- Coding (from SolvedProblem + CodingProblem) ----------
const getCodingStats = async (userId) => {
  const [solvedDocs, totalProblems] = await Promise.all([
    SolvedProblem.find({ user: userId }).populate("problem", "title category difficulty").sort({ solvedAt: -1 }),
    CodingProblem.countDocuments({ isActive: true }),
  ]);

  // A populated `problem` can be null if it was later deleted/deactivated
  const solvedWithProblem = solvedDocs.filter((doc) => doc.problem);

  const easySolved = solvedWithProblem.filter((doc) => doc.problem.difficulty === "Easy").length;
  const mediumSolved = solvedWithProblem.filter((doc) => doc.problem.difficulty === "Medium").length;
  const hardSolved = solvedWithProblem.filter((doc) => doc.problem.difficulty === "Hard").length;
  const solved = solvedWithProblem.length;
  const percent = totalProblems > 0 ? clamp((solved / totalProblems) * 100) : 0;

  const events = solvedWithProblem.map((doc) => ({
    type: "coding",
    title: `Solved "${doc.problem.title}"`,
    detail: `${doc.problem.difficulty} - ${doc.problem.category}`,
    date: doc.solvedAt,
  }));

  return {
    totalProblems,
    solved,
    percent,
    easySolved,
    mediumSolved,
    hardSolved,
    lastSolvedDate: solvedWithProblem[0]?.solvedAt || null,
    events,
  };
};

// ---------- Mock interviews (from InterviewResult) ----------
const getInterviewStats = async (userId) => {
  const results = await InterviewResult.find({ user: userId }).sort({ completedAt: -1 });

  const count = results.length;
  const averageScore = count ? clamp(results.reduce((sum, r) => sum + (r.score || 0), 0) / count) : 0;

  // Oldest-to-newest, capped, for the trend-style history the dashboard reads
  const history = [...results]
    .reverse()
    .slice(-6)
    .map((r) => ({ date: r.completedAt, score: r.score, type: r.category }));

  const events = results.map((r) => ({
    type: "interview",
    title: `${r.category} mock interview - ${r.score}%`,
    detail: `${r.difficulty} difficulty`,
    date: r.completedAt,
  }));

  return { count, averageScore, history, events };
};

// ---------- Resume (from Resume) ----------
// Mirrors the exact section weights the Resume Builder itself uses
// (frontend/src/utils/resumeFormat.js -> RESUME_SCORE_SECTIONS) so the
// score shown here always matches the score shown on the Resume page.
const URL_REGEX = /^https?:\/\/[^\s]+\.[^\s]+$/i;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^[+]?[\d\s()-]{7,15}$/;
const RESUME_SCORE_SECTIONS = [
  { key: "personalInfo", weight: 10 },
  { key: "objective", weight: 5 },
  { key: "education", weight: 15 },
  { key: "skills", weight: 15 },
  { key: "projects", weight: 15 },
  { key: "experience", weight: 15 },
  { key: "certifications", weight: 10 },
  { key: "achievements", weight: 5 },
  { key: "github", weight: 5 },
  { key: "linkedin", weight: 5 },
];

const getResumeStats = async (userId) => {
  const resume = await Resume.findOne({ user: userId });
  if (!resume) {
    return { score: 0, atsScore: 0, lastUpdated: null, events: [] };
  }

  const info = resume.personalInfo || {};
  // Mirrors validatePersonalInfo() in resumeFormat.js exactly (format checks
  // included, not just presence) so this score can never disagree with the
  // one shown on the Resume Builder / Progress page for the same resume.
  const status = {
    personalInfo:
      Boolean(info.fullName?.trim()) &&
      Boolean(info.email?.trim()) &&
      EMAIL_REGEX.test(info.email.trim()) &&
      Boolean(info.phone?.trim()) &&
      PHONE_REGEX.test(info.phone.trim()) &&
      Boolean(info.location?.trim()) &&
      (!info.linkedin?.trim() || URL_REGEX.test(info.linkedin.trim())) &&
      (!info.github?.trim() || URL_REGEX.test(info.github.trim())),
    objective: Boolean(resume.objective?.trim()),
    education: (resume.education || []).some(
      (e) =>
        e.college?.trim() &&
        e.degree?.trim() &&
        e.branch?.trim() &&
        e.year?.trim() &&
        /^\d{4}$/.test(e.year.trim()) &&
        (!e.cgpa?.toString().trim() || (!Number.isNaN(Number(e.cgpa)) && Number(e.cgpa) >= 0 && Number(e.cgpa) <= 10))
    ),
    skills: (resume.skills || []).length > 0,
    projects: (resume.projects || []).some((p) => p.name?.trim() && p.description?.trim()),
    experience: (resume.experience || []).some((e) => e.role?.trim() && e.organization?.trim()),
    certifications: (resume.certifications || []).some((c) => c.title?.trim()),
    achievements: (resume.achievements || []).some((a) => a.text?.trim()),
    github: Boolean(info.github?.trim()) && URL_REGEX.test(info.github.trim()),
    linkedin: Boolean(info.linkedin?.trim()) && URL_REGEX.test(info.linkedin.trim()),
  };

  const score = clamp(RESUME_SCORE_SECTIONS.reduce((sum, { key, weight }) => sum + (status[key] ? weight : 0), 0));

  const events = [
    {
      type: "resume",
      title: score > 0 ? "Resume updated" : "Resume created",
      detail: `${score}% complete`,
      date: resume.updatedAt,
    },
  ];

  return { score, atsScore: score, lastUpdated: resume.updatedAt, events };
};

// ---------- Streak (derived from real activity dates across all modules) ----------
const computeStreak = (allDates) => {
  const uniqueDayKeys = [...new Set(allDates.filter(Boolean).map((d) => dayKey(d)))];
  if (uniqueDayKeys.length === 0) {
    return { current: 0, longest: 0, lastActivityDate: null };
  }

  const days = uniqueDayKeys.map((k) => new Date(k)).sort((a, b) => a - b);

  let longest = 1;
  let run = 1;
  for (let i = 1; i < days.length; i += 1) {
    const diffDays = Math.round((days[i] - days[i - 1]) / 86400000);
    run = diffDays === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
  }

  const daySet = new Set(uniqueDayKeys);
  const today = startOfDay(new Date());
  const cursor = new Date(today);
  // A streak counts as "current" if the most recent activity was today or
  // yesterday - otherwise it's broken, even though `longest` still records it.
  if (!daySet.has(cursor.toDateString())) {
    cursor.setDate(cursor.getDate() - 1);
  }
  let current = 0;
  while (daySet.has(cursor.toDateString())) {
    current += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return { current, longest, lastActivityDate: days[days.length - 1] };
};

// ---------- Weighted placement readiness ----------
// Same blend the dashboard has always used: coding and aptitude carry the
// most signal, resume the least.
const computeReadiness = ({ aptitude, coding, interview, resume }) => {
  const weighted = aptitude.score * 0.25 + coding.percent * 0.3 + interview.averageScore * 0.25 + resume.score * 0.2;
  return clamp(weighted);
};

// ---------- Rule-based "what to practice next" recommendations ----------
const buildRecommendations = ({ aptitude, coding, interview, resume }) => {
  const weakestAptitude = [
    { key: "Quantitative", score: aptitude.quant },
    { key: "Logical Reasoning", score: aptitude.logical },
    { key: "Verbal Ability", score: aptitude.verbal },
    { key: "Data Interpretation", score: aptitude.dataInterpretation },
  ].sort((a, b) => a.score - b.score)[0];

  const candidates = [
    {
      area: "Aptitude",
      title: `${weakestAptitude.key} practice set`,
      reason: `Your ${weakestAptitude.key.toLowerCase()} score is ${clamp(weakestAptitude.score)}% - your weakest aptitude area.`,
      priority: 100 - weakestAptitude.score,
      path: "/aptitude",
      icon: "bi-calculator-fill",
    },
    {
      area: "Coding",
      title: coding.hardSolved < coding.mediumSolved ? "Hard-difficulty DSA set" : "Medium-difficulty DSA set",
      reason: `You've solved ${coding.solved} of ${coding.totalProblems} problems so far.`,
      priority: 100 - coding.percent,
      path: "/coding",
      icon: "bi-code-slash",
    },
    {
      area: "Mock Interview",
      title: interview.count === 0 ? "Book your first mock interview" : "Schedule another mock interview",
      reason:
        interview.count === 0
          ? "No mock interviews logged yet - this carries 25% of your readiness score."
          : `Average interview score is ${clamp(interview.averageScore)}%.`,
      priority: 100 - interview.averageScore,
      path: "/mock-interview",
      icon: "bi-camera-video-fill",
    },
    {
      area: "Resume",
      title: resume.score === 0 ? "Build your resume" : "Refine your resume with the ATS checker",
      reason: resume.score === 0 ? "You haven't built a resume yet." : `Current ATS score is ${clamp(resume.atsScore)}%.`,
      priority: 100 - resume.score,
      path: "/resume",
      icon: "bi-file-earmark-person-fill",
    },
  ];

  return candidates.sort((a, b) => b.priority - a.priority).slice(0, 3);
};

// ---------- Weekly practice-activity chart (last 7 days) ----------
const buildWeeklyActivity = (events) => {
  const days = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = startOfDay(new Date());
    d.setDate(d.getDate() - i);
    days.push(d);
  }

  return days.map((day) => ({
    label: day.toLocaleDateString("en-US", { weekday: "short" }),
    date: day.toISOString(),
    count: events.filter((e) => e.date && isSameDay(e.date, day)).length,
  }));
};

// Records at most one readiness snapshot per calendar day, reusing the
// Progress model purely as a snapshot cache (no other module's data lives
// on it that we read from here).
const recordReadinessSnapshot = async (userId, readiness) => {
  let progress = await Progress.findOne({ user: userId }).select("readinessHistory");
  if (!progress) {
    progress = await Progress.create({ user: userId });
  }

  const lastSnapshot = progress.readinessHistory[progress.readinessHistory.length - 1];
  if (!lastSnapshot || !isSameDay(lastSnapshot.date, new Date())) {
    progress.readinessHistory.push({ date: new Date(), value: readiness });
    if (progress.readinessHistory.length > 30) {
      progress.readinessHistory = progress.readinessHistory.slice(-30);
    }
    await progress.save();
  }

  return progress.readinessHistory;
};

// @desc    Get the logged-in student's full Progress/Dashboard payload -
//          computed live from real aptitude, coding, interview and resume
//          data (no separate/duplicated numbers stored anywhere else)
// @route   GET /api/progress/me
// @access  Private
export const getMyProgress = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [aptitude, coding, interview, resume] = await Promise.all([
      getAptitudeStats(userId),
      getCodingStats(userId),
      getInterviewStats(userId),
      getResumeStats(userId),
    ]);

    const readiness = computeReadiness({ aptitude, coding, interview, resume });
    const readinessHistory = await recordReadinessSnapshot(userId, readiness);

    const allEvents = [...aptitude.events, ...coding.events, ...interview.events, ...resume.events];
    const recentActivity = allEvents
      .filter((e) => e.date)
      .sort((a, b) => new Date(b.date) - new Date(a.date))
      .slice(0, 8);

    const streak = computeStreak(allEvents.map((e) => e.date));

    res.status(200).json({
      placementReadiness: readiness,
      aptitude: {
        score: aptitude.score,
        quant: aptitude.quant,
        logical: aptitude.logical,
        verbal: aptitude.verbal,
        dataInterpretation: aptitude.dataInterpretation,
        testsTaken: aptitude.testsTaken,
        lastTestDate: aptitude.lastTestDate,
      },
      coding: {
        totalProblems: coding.totalProblems,
        solved: coding.solved,
        percent: coding.percent,
        easySolved: coding.easySolved,
        mediumSolved: coding.mediumSolved,
        hardSolved: coding.hardSolved,
        lastSolvedDate: coding.lastSolvedDate,
      },
      mockInterviews: {
        count: interview.count,
        averageScore: interview.averageScore,
        history: interview.history,
      },
      resume: {
        score: resume.score,
        atsScore: resume.atsScore,
        lastUpdated: resume.lastUpdated,
      },
      streak,
      readinessHistory,
      weeklyActivity: buildWeeklyActivity(allEvents),
      recentActivity,
      recommendedPractice: buildRecommendations({ aptitude, coding, interview, resume }),
    });
  } catch (error) {
    next(error);
  }
};
