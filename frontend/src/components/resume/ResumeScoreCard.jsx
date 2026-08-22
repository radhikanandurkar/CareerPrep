import { scoreMeta } from "../../utils/resumeFormat.js";

// Shows the rule-based resume score alongside its breakdown — which
// sections earned points, which didn't, and what to add next. Purely
// presentational: all the scoring logic lives in utils/resumeFormat.js
// (getResumeScore) so this component just renders whatever it's given.
// Reuses existing chip/progress-bar classes from theme.css and
// aptitude.css — no new styles.
const ResumeScoreCard = ({ resumeScore, completionPercent }) => {
  const { score, completedSections, missingSections, suggestions } = resumeScore;
  const meta = scoreMeta(score);

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-2">
        <span className="eyebrow d-block mb-0">Resume Score</span>
        <span className={`chip ${meta.className}`}>{meta.label}</span>
      </div>

      <div className="d-flex align-items-baseline gap-2 mb-2">
        <span className="font-display fw-bold" style={{ fontSize: "1.8rem" }}>
          {score}
        </span>
        <span className="text-muted small">/ 100</span>
      </div>

      <div className="test-progress-track mb-2">
        <div className="test-progress-fill" style={{ width: `${score}%` }}></div>
      </div>
      <p className="text-muted small mb-3">
        {completionPercent}% of sections have at least one complete entry.
      </p>

      {completedSections.length > 0 && (
        <div className="mb-3">
          <span className="text-muted small fw-semibold d-block mb-2">Completed sections</span>
          <div className="d-flex flex-wrap gap-2">
            {completedSections.map((section) => (
              <span className="chip chip-easy" key={section.key}>
                <i className="bi bi-check-circle me-1"></i>
                {section.label}
              </span>
            ))}
          </div>
        </div>
      )}

      {missingSections.length > 0 && (
        <div className="mb-3">
          <span className="text-muted small fw-semibold d-block mb-2">Missing sections</span>
          <div className="d-flex flex-wrap gap-2">
            {missingSections.map((section) => (
              <span className="chip chip-hard" key={section.key}>
                <i className="bi bi-exclamation-circle me-1"></i>
                {section.label} · +{section.weight}
              </span>
            ))}
          </div>
        </div>
      )}

      {suggestions.length > 0 && (
        <div>
          <span className="text-muted small fw-semibold d-block mb-2">Improve your score</span>
          <ul className="text-muted small mb-0 ps-3">
            {suggestions.map((suggestion) => (
              <li key={suggestion}>{suggestion}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default ResumeScoreCard;
