const stateClass = (q, isCurrent) => {
  if (isCurrent) return "qp-btn--current";
  if (q.selectedOption && q.markedForReview) return "qp-btn--answered-marked";
  if (q.markedForReview) return "qp-btn--marked";
  if (q.selectedOption) return "qp-btn--answered";
  return "";
};

const QuestionPalette = ({ questions, currentIndex, onJump }) => (
  <div>
    <div className="qp-grid mb-3">
      {questions.map((q, i) => (
        <button
          key={q.questionId}
          type="button"
          className={`qp-btn ${stateClass(q, i === currentIndex)}`}
          onClick={() => onJump(i)}
          aria-current={i === currentIndex}
          aria-label={`Question ${i + 1}${q.selectedOption ? ", answered" : ", not answered"}${
            q.markedForReview ? ", marked for review" : ""
          }`}
        >
          {i + 1}
        </button>
      ))}
    </div>

    <div className="d-flex flex-column gap-2">
      <span className="qp-legend-item">
        <span className="qp-legend-dot qp-legend-dot--answered"></span>
        Answered
      </span>
      <span className="qp-legend-item">
        <span className="qp-legend-dot qp-legend-dot--marked"></span>
        Marked for review
      </span>
      <span className="qp-legend-item">
        <span className="qp-legend-dot qp-legend-dot--unanswered"></span>
        Not answered
      </span>
    </div>
  </div>
);

export default QuestionPalette;
