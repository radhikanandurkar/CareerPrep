import express from "express";
import {
  getCompanies,
  getCompanyById,
  getFilterOptions,
  createCompany,
  updateCompany,
  deleteCompany,
} from "../controllers/companyController.js";
import { protect, authorize } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public read endpoints — listing, search, filters & sorting all live under GET /
router.get("/", getCompanies);
router.get("/meta/filters", getFilterOptions);
router.get("/:id", getCompanyById);

// Admin-only write endpoints
router.post("/", protect, authorize("admin"), createCompany);
router.put("/:id", protect, authorize("admin"), updateCompany);
router.delete("/:id", protect, authorize("admin"), deleteCompany);

export default router;
