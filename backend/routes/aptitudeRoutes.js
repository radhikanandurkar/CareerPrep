import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import {
  getAptitudeMeta,
  startTest,
  getTest,
  saveAnswer,
  submitTest,
  getResult,
  getHistory,
  createQuestion,
  getQuestions,
  updateQuestion,
  deleteQuestion,
} from "../controllers/aptitudeController.js";

const router = express.Router();

// All aptitude routes require a logged-in student
router.use(protect);

router.get("/meta", getAptitudeMeta);

router.get("/tests", getHistory);
router.post("/tests", startTest);
router.get("/tests/:id", getTest);
router.patch("/tests/:id/answer", saveAnswer);
router.post("/tests/:id/submit", submitTest);
router.get("/tests/:id/result", getResult);

// Question-bank management — admin only
router.get("/questions", authorize("admin"), getQuestions);
router.post("/questions", authorize("admin"), createQuestion);
router.put("/questions/:id", authorize("admin"), updateQuestion);
router.delete("/questions/:id", authorize("admin"), deleteQuestion);

export default router;
