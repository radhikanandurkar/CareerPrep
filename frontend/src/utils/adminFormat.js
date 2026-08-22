// ---------- Shared enums (mirror the backend model enums for form dropdowns) ----------
export const APTITUDE_CATEGORIES = ["Quantitative", "Logical Reasoning", "Verbal", "Data Interpretation"];
export const DIFFICULTIES = ["Easy", "Medium", "Hard"];
export const CODING_CATEGORIES = [
  "Array",
  "String",
  "Linked List",
  "Stack & Queue",
  "Tree",
  "Graph",
  "Dynamic Programming",
  "Recursion & Backtracking",
  "Greedy",
  "Sorting & Searching",
  "Hashing",
  "Math",
];
export const INTERVIEW_CATEGORIES = ["HR", "Technical", "Behavioral"];
export const COMPANY_STATUSES = ["Upcoming", "Ongoing", "Closed"];

const URL_REGEX = /^https?:\/\/[^\s]+\.[^\s]+$/i;

// Turns "a, b,  c" into ["a", "b", "c"]
export const listFromText = (text) =>
  String(text || "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);

export const textFromList = (list) => (Array.isArray(list) ? list.join(", ") : "");

// ---------------------------------------------------------------------------
// Company
// ---------------------------------------------------------------------------
export const emptyCompany = () => ({
  name: "",
  description: "",
  industry: "",
  location: "",
  logo: "",
  website: "",
  minimumCGPA: "",
  package: { min: "", max: "", currency: "LPA" },
  skills: [],
  eligibility: { branches: [], maxBacklogs: 0, graduationYears: [] },
  selectionRounds: [],
  difficulty: "Medium",
  status: "Upcoming",
  openPositions: "",
  driveDate: "",
});

export const fromApiCompany = (c = {}) => ({
  name: c.name || "",
  description: c.description || "",
  industry: c.industry || "",
  location: c.location || "",
  logo: c.logo || "",
  website: c.website || "",
  minimumCGPA: c.minimumCGPA ?? "",
  package: { min: c.package?.min ?? "", max: c.package?.max ?? "", currency: c.package?.currency || "LPA" },
  skills: Array.isArray(c.skills) ? c.skills : [],
  eligibility: {
    branches: Array.isArray(c.eligibility?.branches) ? c.eligibility.branches : [],
    maxBacklogs: c.eligibility?.maxBacklogs ?? 0,
    graduationYears: Array.isArray(c.eligibility?.graduationYears) ? c.eligibility.graduationYears : [],
  },
  selectionRounds: Array.isArray(c.selectionRounds) ? c.selectionRounds : [],
  difficulty: c.difficulty || "Medium",
  status: c.status || "Upcoming",
  openPositions: c.openPositions ?? "",
  driveDate: c.driveDate ? String(c.driveDate).slice(0, 10) : "",
});

export const toApiCompanyPayload = (f) => ({
  name: f.name.trim(),
  description: f.description.trim(),
  industry: f.industry.trim(),
  location: f.location.trim(),
  logo: f.logo.trim(),
  website: f.website.trim(),
  minimumCGPA: Number(f.minimumCGPA),
  package: { min: Number(f.package.min), max: Number(f.package.max), currency: f.package.currency || "LPA" },
  skills: f.skills,
  eligibility: {
    branches: f.eligibility.branches,
    maxBacklogs: Number(f.eligibility.maxBacklogs) || 0,
    graduationYears: f.eligibility.graduationYears,
  },
  selectionRounds: f.selectionRounds,
  difficulty: f.difficulty,
  status: f.status,
  openPositions: Number(f.openPositions) || 0,
  ...(f.driveDate ? { driveDate: f.driveDate } : {}),
});

export const validateCompany = (f) => {
  const errors = {};
  if (!f.name.trim()) errors.name = "Company name is required";
  if (!f.description.trim()) errors.description = "Description is required";
  if (!f.industry.trim()) errors.industry = "Industry is required";
  if (!f.location.trim()) errors.location = "Location is required";
  if (f.minimumCGPA === "" || Number.isNaN(Number(f.minimumCGPA))) errors.minimumCGPA = "Enter a valid CGPA";
  else if (Number(f.minimumCGPA) < 0 || Number(f.minimumCGPA) > 10) errors.minimumCGPA = "CGPA must be between 0 and 10";
  if (f.package.min === "" || Number.isNaN(Number(f.package.min))) errors.packageMin = "Enter a minimum package";
  if (f.package.max === "" || Number.isNaN(Number(f.package.max))) errors.packageMax = "Enter a maximum package";
  if (!Number.isNaN(Number(f.package.min)) && !Number.isNaN(Number(f.package.max)) && Number(f.package.min) > Number(f.package.max)) {
    errors.packageMax = "Maximum package must be greater than or equal to the minimum";
  }
  if (!f.difficulty) errors.difficulty = "Choose a difficulty";
  if (f.website.trim() && !URL_REGEX.test(f.website.trim())) errors.website = "Enter a full URL (https://...)";
  if (f.logo.trim() && !URL_REGEX.test(f.logo.trim())) errors.logo = "Enter a full image URL (https://...)";
  return errors;
};

// ---------------------------------------------------------------------------
// Aptitude question
// ---------------------------------------------------------------------------
export const emptyAptitudeQuestion = () => ({
  category: "Quantitative",
  difficulty: "Easy",
  passage: "",
  questionText: "",
  options: [
    { label: "A", text: "" },
    { label: "B", text: "" },
    { label: "C", text: "" },
    { label: "D", text: "" },
  ],
  correctOption: "A",
  explanation: "",
  marks: 1,
  tags: [],
  isActive: true,
});

export const fromApiAptitudeQuestion = (q = {}) => ({
  category: q.category || "Quantitative",
  difficulty: q.difficulty || "Easy",
  passage: q.passage || "",
  questionText: q.questionText || "",
  options:
    Array.isArray(q.options) && q.options.length === 4
      ? ["A", "B", "C", "D"].map((label) => ({
          label,
          text: q.options.find((o) => o.label === label)?.text || "",
        }))
      : emptyAptitudeQuestion().options,
  correctOption: q.correctOption || "A",
  explanation: q.explanation || "",
  marks: q.marks ?? 1,
  tags: Array.isArray(q.tags) ? q.tags : [],
  isActive: q.isActive !== false,
});

export const toApiAptitudeQuestionPayload = (f) => ({
  category: f.category,
  difficulty: f.difficulty,
  passage: f.passage.trim(),
  questionText: f.questionText.trim(),
  options: f.options.map((o) => ({ label: o.label, text: o.text.trim() })),
  correctOption: f.correctOption,
  explanation: f.explanation.trim(),
  marks: Number(f.marks) || 1,
  tags: f.tags,
  isActive: f.isActive,
});

export const validateAptitudeQuestion = (f) => {
  const errors = {};
  if (!f.questionText.trim()) errors.questionText = "Question text is required";
  f.options.forEach((o, i) => {
    if (!o.text.trim()) errors[`option${i}`] = `Option ${o.label} is required`;
  });
  if (!["A", "B", "C", "D"].includes(f.correctOption)) errors.correctOption = "Choose the correct option";
  if (!f.marks || Number(f.marks) < 1) errors.marks = "Marks must be at least 1";
  return errors;
};

// ---------------------------------------------------------------------------
// Coding problem
// ---------------------------------------------------------------------------
export const emptyCodingProblem = () => ({
  title: "",
  description: "",
  statement: "",
  category: "Array",
  difficulty: "Easy",
  tags: [],
  estimatedMinutes: "",
  acceptanceRate: "",
  companies: [],
  examples: [{ input: "", output: "", explanation: "" }],
  constraints: [],
  solution: { approach: "", timeComplexity: "", spaceComplexity: "" },
});

export const fromApiCodingProblem = (p = {}) => ({
  title: p.title || "",
  description: p.description || "",
  statement: p.statement || "",
  category: p.category || "Array",
  difficulty: p.difficulty || "Easy",
  tags: Array.isArray(p.tags) ? p.tags : [],
  estimatedMinutes: p.estimatedMinutes ?? "",
  acceptanceRate: p.acceptanceRate ?? "",
  companies: Array.isArray(p.companies) ? p.companies : [],
  examples: Array.isArray(p.examples) && p.examples.length ? p.examples : emptyCodingProblem().examples,
  constraints: Array.isArray(p.constraints) ? p.constraints : [],
  solution: {
    approach: p.solution?.approach || "",
    timeComplexity: p.solution?.timeComplexity || "",
    spaceComplexity: p.solution?.spaceComplexity || "",
  },
});

export const toApiCodingProblemPayload = (f) => ({
  title: f.title.trim(),
  description: f.description.trim(),
  statement: f.statement.trim(),
  category: f.category,
  difficulty: f.difficulty,
  tags: f.tags,
  estimatedMinutes: Number(f.estimatedMinutes),
  acceptanceRate: Number(f.acceptanceRate),
  companies: f.companies,
  examples: f.examples.filter((e) => e.input.trim() || e.output.trim()).map((e) => ({
    input: e.input.trim(),
    output: e.output.trim(),
    explanation: e.explanation.trim(),
  })),
  constraints: f.constraints,
  solution: {
    approach: f.solution.approach.trim(),
    timeComplexity: f.solution.timeComplexity.trim(),
    spaceComplexity: f.solution.spaceComplexity.trim(),
  },
});

export const validateCodingProblem = (f) => {
  const errors = {};
  if (!f.title.trim()) errors.title = "Title is required";
  if (!f.description.trim()) errors.description = "A short card description is required";
  if (!f.statement.trim()) errors.statement = "The full problem statement is required";
  if (f.estimatedMinutes === "" || Number(f.estimatedMinutes) < 1) errors.estimatedMinutes = "Enter a valid time (minutes)";
  if (f.acceptanceRate === "" || Number(f.acceptanceRate) < 0 || Number(f.acceptanceRate) > 100) {
    errors.acceptanceRate = "Acceptance rate must be between 0 and 100";
  }
  const hasExample = f.examples.some((e) => e.input.trim() && e.output.trim());
  if (!hasExample) errors.examples = "At least one complete example (input + output) is required";
  return errors;
};

// ---------------------------------------------------------------------------
// Interview question
// ---------------------------------------------------------------------------
export const emptyInterviewQuestion = () => ({
  question: "",
  category: "HR",
  difficulty: "Easy",
  expectedPoints: [],
});

export const fromApiInterviewQuestion = (q = {}) => ({
  question: q.question || "",
  category: q.category || "HR",
  difficulty: q.difficulty || "Easy",
  expectedPoints: Array.isArray(q.expectedPoints) ? q.expectedPoints : [],
});

export const toApiInterviewQuestionPayload = (f) => ({
  question: f.question.trim(),
  category: f.category,
  difficulty: f.difficulty,
  expectedPoints: f.expectedPoints,
  // Always active: the only listing endpoint available to the admin panel
  // filters isActive:true, so a question set inactive here would vanish
  // from the admin's own list with no way to bring it back through the UI.
  isActive: true,
});

export const validateInterviewQuestion = (f) => {
  const errors = {};
  if (!f.question.trim()) errors.question = "Question text is required";
  return errors;
};
