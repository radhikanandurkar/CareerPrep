// Difficulty chip styling reuses the same `.chip-easy / .chip-medium / .chip-hard`
// classes already defined in styles/companies.css for the Companies module.
export const codingDifficultyMeta = {
  Easy: { label: "Easy", className: "chip-easy" },
  Medium: { label: "Medium", className: "chip-medium" },
  Hard: { label: "Hard", className: "chip-hard" },
};

// Icon shown on each problem card / details header, keyed by category.
export const categoryIcon = {
  Array: "bi-grid-3x3-gap",
  String: "bi-quote",
  "Linked List": "bi-link-45deg",
  "Stack & Queue": "bi-layer-stack",
  Tree: "bi-diagram-2",
  Graph: "bi-share",
  "Dynamic Programming": "bi-diagram-3",
  "Recursion & Backtracking": "bi-arrow-repeat",
  Greedy: "bi-lightning-charge",
  "Sorting & Searching": "bi-sort-down",
  Hashing: "bi-hash",
  Math: "bi-calculator",
};

export const getCategoryIcon = (category) => categoryIcon[category] || "bi-code-slash";
