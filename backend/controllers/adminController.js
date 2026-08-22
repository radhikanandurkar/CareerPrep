import User from "../models/User.js";
import Company from "../models/Company.js";
import Question from "../models/Question.js";
import CodingProblem from "../models/CodingProblem.js";
import InterviewQuestion from "../models/InterviewQuestion.js";
import TestAttempt from "../models/TestAttempt.js";
import SolvedProblem from "../models/SolvedProblem.js";
import InterviewResult from "../models/InterviewResult.js";
import Resume from "../models/Resume.js";

// ---------------------------------------------------------------------------
// Read-only admin dashboard stats. Every number is computed live from the
// same collections each module already owns (User, Company, Question,
// CodingProblem, InterviewQuestion, TestAttempt, SolvedProblem,
// InterviewResult, Resume) — nothing new is stored, nothing is duplicated.
// ---------------------------------------------------------------------------

const daysAgo = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(0, 0, 0, 0);
  return d;
};

// @desc    Platform-wide statistics for the admin dashboard
// @route   GET /api/admin/stats
// @access  Private/Admin
export const getAdminStats = async (req, res, next) => {
  try {
    const since7Days = daysAgo(7);

    const [
      totalStudents,
      totalAdmins,
      newSignupsLast7Days,
      totalCompanies,
      companiesByStatus,
      totalAptitudeQuestions,
      totalAptitudeAttempts,
      aptitudeAttemptsLast7Days,
      totalCodingProblems,
      totalSolvedRecords,
      uniqueCodingSolvers,
      totalInterviewQuestions,
      totalInterviewResults,
      totalResumes,
    ] = await Promise.all([
      User.countDocuments({ role: "student" }),
      User.countDocuments({ role: "admin" }),
      User.countDocuments({ role: "student", createdAt: { $gte: since7Days } }),
      Company.countDocuments(),
      Company.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      Question.countDocuments(),
      TestAttempt.countDocuments({ status: { $ne: "in-progress" } }),
      TestAttempt.countDocuments({ status: { $ne: "in-progress" }, submittedAt: { $gte: since7Days } }),
      CodingProblem.countDocuments(),
      SolvedProblem.countDocuments(),
      SolvedProblem.distinct("user"),
      InterviewQuestion.countDocuments(),
      InterviewResult.countDocuments(),
      Resume.countDocuments(),
    ]);

    const statusCounts = { Upcoming: 0, Ongoing: 0, Closed: 0 };
    companiesByStatus.forEach(({ _id, count }) => {
      if (_id && Object.prototype.hasOwnProperty.call(statusCounts, _id)) {
        statusCounts[_id] = count;
      }
    });

    res.status(200).json({
      users: {
        totalStudents,
        totalAdmins,
        newSignupsLast7Days,
      },
      companies: {
        total: totalCompanies,
        upcoming: statusCounts.Upcoming,
        ongoing: statusCounts.Ongoing,
        closed: statusCounts.Closed,
      },
      aptitude: {
        totalQuestions: totalAptitudeQuestions,
        totalAttempts: totalAptitudeAttempts,
        attemptsLast7Days: aptitudeAttemptsLast7Days,
      },
      coding: {
        totalProblems: totalCodingProblems,
        totalSolvedRecords,
        uniqueSolvers: uniqueCodingSolvers.length,
      },
      interview: {
        totalQuestions: totalInterviewQuestions,
        totalResultsLogged: totalInterviewResults,
      },
      resumes: {
        totalCreated: totalResumes,
      },
    });
  } catch (error) {
    next(error);
  }
};
