import express from "express";
import { registerUser, loginUser, getMe } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import { registerValidationRules, loginValidationRules, validate } from "../middleware/validators.js";

const router = express.Router();

router.post("/register", registerValidationRules, validate, registerUser);
router.post("/login", loginValidationRules, validate, loginUser);
router.get("/me", protect, getMe);

export default router;
