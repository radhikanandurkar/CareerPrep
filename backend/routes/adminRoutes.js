import express from "express";
import { protect, authorize } from "../middleware/authMiddleware.js";
import { getAdminStats } from "../controllers/adminController.js";

const router = express.Router();

// Every route under /api/admin requires a logged-in admin.
// Company / aptitude-question / coding-problem CRUD already live in their
// own modules (companyRoutes, aptitudeRoutes, codingRoutes) behind the same
// protect + authorize("admin") guard, so they're intentionally not
// duplicated here — only the admin-only stats endpoint is new.
router.use(protect, authorize("admin"));

router.get("/stats", getAdminStats);

export default router;
