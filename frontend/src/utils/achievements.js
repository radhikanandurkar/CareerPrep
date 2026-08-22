// Simple, transparent, rule-based achievements for the Progress page.
// Every badge is a plain threshold check against numbers already returned
// by GET /api/progress/me (plus the resume score computed on the client
// from the saved resume) — no hidden scoring, no external calls.

export const ACHIEVEMENT_DEFINITIONS = [
  {
    key: "aptitudeStarter",
    label: "Aptitude Starter",
    icon: "bi-calculator-fill",
    description: "Complete your first aptitude test.",
    isEarned: (progress) => (progress?.aptitude?.testsTaken || 0) >= 1,
  },
  {
    key: "aptitudeMaster",
    label: "Aptitude Master",
    icon: "bi-mortarboard-fill",
    description: "Reach an 80%+ average aptitude score.",
    isEarned: (progress) => (progress?.aptitude?.score || 0) >= 80,
  },
  {
    key: "codingBeginner",
    label: "Coding Beginner",
    icon: "bi-code-slash",
    description: "Solve your first coding problem.",
    isEarned: (progress) => (progress?.coding?.solved || 0) >= 1,
  },
  {
    key: "codingPro",
    label: "Coding Pro",
    icon: "bi-code-square",
    description: "Solve 50 or more coding problems.",
    isEarned: (progress) => (progress?.coding?.solved || 0) >= 50,
  },
  {
    key: "interviewReady",
    label: "Interview Ready",
    icon: "bi-camera-video-fill",
    description: "Complete a mock interview with a 60%+ score.",
    isEarned: (progress) =>
      (progress?.mockInterviews?.count || 0) >= 1 && (progress?.mockInterviews?.averageScore || 0) >= 60,
  },
  {
    key: "resumeReady",
    label: "Resume Ready",
    icon: "bi-file-earmark-person-fill",
    description: "Reach a 70%+ resume score.",
    isEarned: (progress, resumeScore) => (resumeScore ?? progress?.resume?.score ?? 0) >= 70,
  },
  {
    key: "sevenDayStreak",
    label: "7 Day Streak",
    icon: "bi-fire",
    description: "Keep a 7-day practice streak going.",
    isEarned: (progress) => (progress?.streak?.longest || 0) >= 7,
  },
];

// Returns every badge with an `earned` flag attached, in the same fixed
// order as ACHIEVEMENT_DEFINITIONS. `resumeScore` is optional — when
// omitted, falls back to progress.resume.score.
export const getAchievements = (progress, resumeScore) =>
  ACHIEVEMENT_DEFINITIONS.map((def) => ({
    key: def.key,
    label: def.label,
    icon: def.icon,
    description: def.description,
    earned: Boolean(progress) && def.isEarned(progress, resumeScore),
  }));
