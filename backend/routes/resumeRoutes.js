import express from "express";
import { protect } from "../middleware/authMiddleware.js";
import { getMyResume, createResume, updateResume } from "../controllers/resumeController.js";

const router = express.Router();

router.get("/me", protect, getMyResume);
router.post("/me", protect, createResume);
router.put("/me", protect, updateResume);

export default router;
