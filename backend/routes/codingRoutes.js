import express from "express";
import {
  getCodingProblems,
  getCodingProblemById,
  getFilterOptions,
  createCodingProblem,
  updateCodingProblem,
  deleteCodingProblem,
} from "../controllers/codingController.js";
import {
  markProblemSolved,
  unmarkProblemSolved,
  checkProblemSolved,
  getSolvedProblems,
} from "../controllers/codingProgressController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public read endpoints — listing, search, category/difficulty filters & sorting all live under GET /
router.get("/", getCodingProblems);
router.get("/meta/filters", getFilterOptions);
// Declared before "/:id" so "progress" isn't swallowed as an :id param
router.get("/progress", protect, getSolvedProblems);
router.get("/:id", getCodingProblemById);

// Per-problem solved-status endpoints — logged-in student only
router.get("/:id/solved", protect, checkProblemSolved);
router.post("/:id/solve", protect, markProblemSolved);
router.delete("/:id/solve", protect, unmarkProblemSolved);

// Admin-only write endpoints
router.post("/", protect, authorize("admin"), createCodingProblem);
router.put("/:id", protect, authorize("admin"), updateCodingProblem);
router.delete("/:id", protect, authorize("admin"), deleteCodingProblem);

export default router;
