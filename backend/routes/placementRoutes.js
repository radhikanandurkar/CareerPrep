import express from "express";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Placeholder endpoint - full placement drive features to be built next
router.get("/", protect, (req, res) => {
  res.status(200).json({
    message: "Placement drives feature coming soon.",
    user: req.user.name,
  });
});

export default router;
