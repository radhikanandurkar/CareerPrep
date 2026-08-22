import mongoose from "mongoose";
import CodingProblem, { CODING_CATEGORIES, CODING_DIFFICULTIES } from "../models/CodingProblem.js";
import { escapeRegex } from "../utils/regexEscape.js";

const DIFFICULTY_RANK = { Easy: 1, Medium: 2, Hard: 3 };

// Turns a comma-separated query param ("Array,Graph") into a clean array
const toList = (value) =>
  value
    ? String(value)
        .split(",")
        .map((v) => v.trim())
        .filter(Boolean)
    : [];

// Builds the shared Mongo match stage from query params so listing + filter-count use the same logic
const buildMatchStage = (query) => {
  const match = { isActive: true };

  const { search, category, difficulty, tags, companies } = query;

  if (search) {
    const regex = new RegExp(escapeRegex(search.trim()), "i");
    match.$or = [{ title: regex }, { description: regex }, { tags: regex }, { companies: regex }];
  }

  const categories = toList(category);
  if (categories.length) {
    match.category = { $in: categories.filter((c) => CODING_CATEGORIES.includes(c)) };
  }

  const difficulties = toList(difficulty);
  if (difficulties.length) {
    match.difficulty = { $in: difficulties.filter((d) => DIFFICULTY_RANK[d]) };
  }

  const tagList = toList(tags);
  if (tagList.length) {
    match.tags = { $in: tagList.map((v) => new RegExp(`^${escapeRegex(v)}$`, "i")) };
  }

  const companyList = toList(companies);
  if (companyList.length) {
    match.companies = { $in: companyList.map((v) => new RegExp(`^${escapeRegex(v)}$`, "i")) };
  }

  return match;
};

const buildSortStage = (sortBy) => {
  switch (sortBy) {
    case "title_desc":
      return { title: -1 };
    case "difficulty_asc":
      return { difficultyRank: 1, title: 1 };
    case "difficulty_desc":
      return { difficultyRank: -1, title: 1 };
    case "acceptance_asc":
      return { acceptanceRate: 1 };
    case "acceptance_desc":
      return { acceptanceRate: -1 };
    case "newest":
      return { createdAt: -1 };
    case "title_asc":
    default:
      return { title: 1 };
  }
};

// @desc    List coding problems with search, category/difficulty filters, sorting and pagination
// @route   GET /api/coding
// @access  Public
export const getCodingProblems = async (req, res, next) => {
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

    const [result] = await CodingProblem.aggregate(pipeline);
    const problems = result?.data || [];
    const total = result?.totalCount?.[0]?.count || 0;

    res.status(200).json({
      problems,
      page,
      limit,
      total,
      pages: Math.max(Math.ceil(total / limit), 1),
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get a single coding problem by its Mongo _id or its slug (e.g. "two-sum")
// @route   GET /api/coding/:id
// @access  Public
export const getCodingProblemById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const problem = mongoose.Types.ObjectId.isValid(id)
      ? await CodingProblem.findOne({ _id: id, isActive: true })
      : await CodingProblem.findOne({ slug: id.toLowerCase(), isActive: true });

    if (!problem) {
      return res.status(404).json({ message: "Coding problem not found" });
    }

    res.status(200).json(problem);
  } catch (error) {
    next(error);
  }
};

// @desc    Distinct filter option values (categories, difficulties)
// @route   GET /api/coding/meta/filters
// @access  Public
export const getFilterOptions = async (req, res, next) => {
  try {
    const categories = await CodingProblem.distinct("category", { isActive: true });

    res.status(200).json({
      categories: CODING_CATEGORIES.filter((c) => categories.includes(c)),
      difficulties: CODING_DIFFICULTIES,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a coding problem
// @route   POST /api/coding
// @access  Private/Admin
export const createCodingProblem = async (req, res, next) => {
  try {
    const problem = await CodingProblem.create(req.body);
    res.status(201).json(problem);
  } catch (error) {
    next(error);
  }
};

// @desc    Update a coding problem
// @route   PUT /api/coding/:id
// @access  Private/Admin
export const updateCodingProblem = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: "Coding problem not found" });
    }

    const problem = await CodingProblem.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!problem) {
      return res.status(404).json({ message: "Coding problem not found" });
    }

    res.status(200).json(problem);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a coding problem
// @route   DELETE /api/coding/:id
// @access  Private/Admin
export const deleteCodingProblem = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(404).json({ message: "Coding problem not found" });
    }

    const problem = await CodingProblem.findByIdAndDelete(id);

    if (!problem) {
      return res.status(404).json({ message: "Coding problem not found" });
    }

    res.status(200).json({ message: "Coding problem deleted successfully" });
  } catch (error) {
    next(error);
  }
};
