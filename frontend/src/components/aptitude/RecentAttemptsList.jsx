import { Link } from "react-router-dom";
import { aptitudeDifficultyChip } from "../../utils/aptitudeFormat.js";
import { formatRelativeDate } from "../../utils/dateFormat.js";

const RecentAttemptsList = ({ attempts = [] }) => {
  if (!attempts.length) {
    return (
      <div className="text-center py-4">
        <i className="bi bi-clipboard-data fs-3 text-muted d-block mb-2"></i>
        <p className="text-muted mb-0">No tests taken yet — start one above to see your history here.</p>
      </div>
    );
  }

  return (
    <ul className="attempt-list list-unstyled mb-0">
      {attempts.map((attempt) => (
        <li key={attempt._id} className="attempt-list-item">
          <div className="min-w-0">
            <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
              <span className="fw-medium">{attempt.category}</span>
              <span className={`chip ${aptitudeDifficultyChip[attempt.difficulty] || "chip-neutral"}`}>
                {attempt.difficulty}
              </span>
              {attempt.status === "expired" && <span className="chip chip-neutral">Time expired</span>}
            </div>
            <p className="text-muted small mb-0">
              {attempt.correctCount}/{attempt.totalQuestions} correct · {attempt.accuracy}% accuracy ·{" "}
              {formatRelativeDate(attempt.submittedAt)}
            </p>
          </div>
          <div className="d-flex align-items-center gap-3 flex-shrink-0">
            <span className="attempt-score">
              {attempt.score}/{attempt.totalMarks}
            </span>
            <Link to={`/aptitude/test/${attempt._id}/result`} className="btn btn-outline-secondary btn-sm">
              View
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
};

export default RecentAttemptsList;
