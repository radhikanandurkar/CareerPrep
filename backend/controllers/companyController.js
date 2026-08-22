import mongoose from "mongoose";
import Company from "../models/Company.js";
import { escapeRegex } from "../utils/regexEscape.js";

const DIFFICULTY_RANK = { Easy: 1, Medium: 2, Hard: 3 };

// Turns a comma-separated query param ("Bangalore,Pune") into a clean array
const toList = (value) =>
  value
    ? String(value)
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean)
    : [];

// Builds the shared Mongo match stage from query params so listing + filter-count use the same logic
const buildMatchStage = (query) => {
  const match = {};

  const { search, industry, location, difficulty, skills, branch, status, cgpa, minPackage, maxPackage } = query;

  if (search) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    match.$or = [{ name: regex }, { description: regex }, { industry: regex }, { location: regex }, { skills: regex }];
  }

  const industries = toList(industry);
  if (industries.length) {
    match.industry = { $in: industries.map((v) => new RegExp(`^${escapeRegex(v)}$`, "i")) };
  }

  const locations = toList(location);
  if (locations.length) {
    match.location = { $in: locations.map((v) => new RegExp(`^${escapeRegex(v)}$`, "i")) };
  }

  const difficulties = toList(difficulty);
  if (difficulties.length) {
    match.difficulty = { $in: difficulties.filter((d) => DIFFICULTY_RANK[d]) };
  }

  const skillList = toList(skills);
  if (skillList.length) {
    match.skills = { $in: skillList.map((v) => new RegExp(`^${escapeRegex(v)}$`, "i")) };
  }

  const statuses = toList(status);
  if (statuses.length) {
    match.status = { $in: statuses };
  }

  // A student can only see companies whose CGPA cutoff they meet
  if (cgpa !== undefined && cgpa !== "" && !Number.isNaN(Number(cgpa))) {
    match.minimumCGPA = { $lte: Number(cgpa) };
  }

  // A branch filter should also include companies open to every branch (empty eligibility list)
  if (branch) {
    match.$and = (match.$and || []).concat([
      {
        $or: [{ "eligibility.branches": { $size: 0 } }, { "eligibility.branches": new RegExp(`^${escapeRegex(branch)}$`, "i") }],
      },
    ]);
  }

  if (minPackage !== undefined && minPackage !== "" && !Number.isNaN(Number(minPackage))) {
    match["package.max"] = { ...(match["package.max"] || {}), $gte: Number(minPackage) };
  }

  if (maxPackage !== undefined && maxPackage !== "" && !Number.isNaN(Number(maxPackage))) {
    match["package.min"] = { ...(match["package.min"] || {}), $lte: Number(maxPackage) };
  }

  return match;
};

const buildSortStage = (sortBy) => {
  switch (sortBy) {
    case "name_asc":
      return { name: 1 };
    case "name_desc":
      return { name: -1 };
    case "package_asc":
      return { "package.max": 1 };
    case "package_desc":
      return { "package.max": -1 };
    case "cgpa_asc":
      return { minimumCGPA: 1 };
    case "cgpa_desc":
      return { minimumCGPA: -1 };
    case "difficulty_asc":
      return { difficultyRank: 1, name: 1 };
    case "difficulty_desc":
      return { difficultyRank: -1, name: 1 };
    case "oldest":
      return { createdAt: 1 };
    case "newest":
    default:
      return { createdAt: -1 };
  }
};

// @desc    List companies with search, filters, sorting and pagination
// @route   GET /api/companies
// @access  Public
export const getCompanies = async (req, res, next) => {
  try {
    const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
    const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 9, 1), 50);
    const skip = (page - 1) * limit;

    const match = buildMatchStage(req.query);
    const sort = buildSortStage(req.query.sortBy);

    const pipeline = [
      { $match: match },
      {
        $addFields: {
          difficultyRank: {
            $switch: {
              branches: [
                { case: { $eq: ["$difficulty", "Easy"] }, then: 1 },
                { case: { $eq: ["$difficulty", "Medium"] }, then: 2 },
                { case: { $eq: ["$difficulty", "Hard"] }, then: 3 },
              ],
              default: 0,
            },
          },
        },
      },
      { $sort: sort },
      {
        $facet: {
          data: [{ $skip: skip }, { $limit: limit }, { $project: { difficultyRank: 0 } }],
          totalCount: [{ $count: "count" }],
        },
      },
    ];

    const [result] = await Company.aggregate(pipeline);
    const companies = result?.data || [];
    const total = result?.totalCount?.[0]?.count || 0;

    res.status(200).json({
      companies,
      page,
      limit,
      total,
      pages: Math.max(Math.ceil(total / limit), 1),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single company's details
// @route   GET /api/companies/:id
// @access  Public
export const getCompanyById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: "Company not found" });
    }

    const company = await Company.findById(id);

    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    res.status(200).json(company);
  } catch (error) {
    next(error);
  }
};

// @desc    Distinct filter option values (industries, locations, skills, difficulty, status)
// @route   GET /api/companies/meta/filters
// @access  Public
export const getFilterOptions = async (req, res, next) => {
  try {
    const [industries, locations, skills] = await Promise.all([
      Company.distinct("industry"),
      Company.distinct("location"),
      Company.distinct("skills"),
    ]);

    const packages = await Company.aggregate([
      {
        $group: {
          _id: null,
          minPackage: { $min: "$package.min" },
          maxPackage: { $max: "$package.max" },
        },
      },
    ]);

    res.status(200).json({
      industries: industries.sort(),
      locations: locations.sort(),
      skills: skills.sort(),
      difficulties: ["Easy", "Medium", "Hard"],
      statuses: ["Upcoming", "Ongoing", "Closed"],
      packageRange: {
        min: packages[0]?.minPackage ?? 0,
        max: packages[0]?.maxPackage ?? 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a company
// @route   POST /api/companies
// @access  Private/Admin
export const createCompany = async (req, res, next) => {
  try {
    const company = await Company.create(req.body);
    res.status(201).json(company);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a company
// @route   PUT /api/companies/:id
// @access  Private/Admin
export const updateCompany = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: "Company not found" });
    }

    const company = await Company.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    res.status(200).json(company);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a company
// @route   DELETE /api/companies/:id
// @access  Private/Admin
export const deleteCompany = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: "Company not found" });
    }

    const company = await Company.findByIdAndDelete(id);

    if (!company) {
      return res.status(404).json({ message: "Company not found" });
    }

    res.status(200).json({ message: "Company deleted successfully" });
  } catch (error) {
    next(error);
  }
};
