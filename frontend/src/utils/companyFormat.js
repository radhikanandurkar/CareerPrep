export const formatPackage = (pkg) => {
  if (!pkg) return "Not disclosed";
  const { min, max, currency = "LPA" } = pkg;
  if (min === max) return `₹${min} ${currency}`;
  return `₹${min} – ${max} ${currency}`;
};

export const difficultyMeta = {
  Easy: { label: "Easy", className: "chip-easy" },
  Medium: { label: "Medium", className: "chip-medium" },
  Hard: { label: "Hard", className: "chip-hard" },
};

export const statusMeta = {
  Upcoming: { label: "Upcoming", className: "chip-upcoming" },
  Ongoing: { label: "Ongoing", className: "chip-ongoing" },
  Closed: { label: "Closed", className: "chip-closed" },
};

export const initialsFromName = (name = "") =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");

export const formatDate = (value) => {
  if (!value) return "";
  try {
    return new Date(value).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  } catch {
    return "";
  }
};
