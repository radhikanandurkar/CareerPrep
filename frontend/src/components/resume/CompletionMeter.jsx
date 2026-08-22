import { completionMeta } from "../../utils/resumeFormat.js";

const CompletionMeter = ({ percent }) => {
  const meta = completionMeta(percent);

  return (
    <div>
      <div className="d-flex align-items-center justify-content-between mb-2">
        <span className="text-muted small fw-semibold">Resume completion</span>
        <span className={`chip ${meta.className}`}>{meta.label}</span>
      </div>
      <div className="test-progress-track mb-2">
        <div className="test-progress-fill" style={{ width: `${percent}%` }}></div>
      </div>
      <p className="text-muted small mb-0">{percent}% complete</p>
    </div>
  );
};

export default CompletionMeter;
