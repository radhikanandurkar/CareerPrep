// A single labeled progress bar row — reuses the exact
// .category-breakdown-row / .test-progress-track / .test-progress-fill
// markup already used on the Aptitude Result page, so it matches the
// rest of the app pixel-for-pixel without any new CSS.
const SkillProgressBar = ({ label, percent, valueLabel }) => {
  const clamped = Math.max(0, Math.min(100, percent));

  return (
    <div className="category-breakdown-row">
      <span className="label">{label}</span>
      <div className="test-progress-track">
        <div className="test-progress-fill" style={{ width: `${clamped}%` }}></div>
      </div>
      <span className="value">{valueLabel ?? `${Math.round(clamped)}%`}</span>
    </div>
  );
};

export default SkillProgressBar;
