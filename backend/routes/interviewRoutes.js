import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import {
  getInterviewQuestions,
  getInterviewQuestionsByCategoryAndDifficulty,
  createInterviewResult,
  getMyInterviewResults,
  createInterviewQuestion,
  updateInterviewQuestion,
  deleteInterviewQuestion,
} from "../controllers/interviewController.js";

const router = express.Router();

// Public read endpoints — question bank
router.get("/questions", getInterviewQuestions);
router.get("/questions/:category/:difficulty", getInterviewQuestionsByCategoryAndDifficulty);

// Logged-in student's own results
router.get("/results", protect, getMyInterviewResults);
router.post("/results", protect, createInterviewResult);

// Question-bank management — admin only
router.post("/questions", protect, authorize("admin"), createInterviewQuestion);
router.put("/questions/:id", protect, authorize("admin"), updateInterviewQuestion);
router.delete("/questions/:id", protect, authorize("admin"), deleteInterviewQuestion);

export default router;
