export const categoryMeta = {
  Quantitative: { icon: "bi-calculator-fill", accent: "sage" },
  "Logical Reasoning": { icon: "bi-diagram-3-fill", accent: "info" },
  Verbal: { icon: "bi-chat-square-text-fill", accent: "amber" },
  "Data Interpretation": { icon: "bi-bar-chart-fill", accent: "danger" },
  Mixed: { icon: "bi-shuffle", accent: "sage" },
};

export const aptitudeDifficultyChip = {
  Easy: "chip-easy",
  Medium: "chip-medium",
  Hard: "chip-hard",
  Mixed: "chip-neutral",
};

// Seconds -> "MM:SS"
export const formatClock = (totalSeconds) => {
  const s = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
};
