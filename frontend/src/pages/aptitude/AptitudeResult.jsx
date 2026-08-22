import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { getResult } from "../../services/aptitudeService.js";
import StatCard from "../../components/dashboard/StatCard.jsx";
import { aptitudeDifficultyChip, formatClock } from "../../utils/aptitudeFormat.js";

const AptitudeResult = () => {
  const { id } = useParams();

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    getResult(id)
      .then((data) => {
        if (!cancelled) setResult(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || "Couldn't load this result.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="card-cp p-5 text-center">
        <div className="spinner-border text-accent" role="status" aria-hidden="true"></div>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="card-cp p-5 text-center">
        <i className="bi bi-exclamation-triangle display-6 text-accent mb-3 d-block"></i>
        <p className="text-muted mb-3">{error || "This result couldn't be found."}</p>
        <Link to="/aptitude" className="btn btn-primary btn-sm">
          Back to Aptitude
        </Link>
      </div>
    );
  }

  const scorePercent = result.totalMarks ? Math.round((result.score / result.totalMarks) * 100) : 0;

  return (
    <div>
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
        <span className="eyebrow">Result</span>
        <div className="d-flex align-items-center gap-2 flex-wrap mb-1">
          <h2 className="font-display fw-bold mb-0">
            {result.category} · {result.difficulty}
          </h2>
          {result.status === "expired" && <span className="chip chip-neutral">Time expired</span>}
        </div>
        <p className="text-muted mb-4">
          Submitted {result.submittedAt ? new Date(result.submittedAt).toLocaleString() : ""} · Time taken{" "}
          {formatClock(result.timeTakenSeconds)}
        </p>
      </motion.div>

      {/* Score summary */}
      <div className="row g-4 mb-4">
        <div className="col-sm-6 col-lg-3">
          <StatCard icon="bi-trophy-fill" label="Score" value={result.score} suffix={`/ ${result.totalMarks}`} helper={`${scorePercent}%`} accent="sage" index={0} />
        </div>
        <div className="col-sm-6 col-lg-3">
          <StatCard icon="bi-check-circle-fill" label="Accuracy" value={result.accuracy} suffix="%" helper={`${result.correctCount} correct`} accent="sage" index={1} />
        </div>
        <div className="col-sm-6 col-lg-3">
          <StatCard icon="bi-x-circle-fill" label="Incorrect" value={result.wrongCount} helper={`${result.unattemptedCount} unattempted`} accent="danger" index={2} />
        </div>
        <div className="col-sm-6 col-lg-3">
          <StatCard icon="bi-stopwatch-fill" label="Time taken" value={formatClock(result.timeTakenSeconds)} helper={`of ${result.durationMinutes} min allotted`} accent="info" index={3} />
        </div>
      </div>

      {/* Category breakdown (only meaningful for Mixed tests, but harmless for single-category too) */}
      {result.categoryBreakdown.length > 0 && (
        <div className="card-cp p-4 mb-4">
          <span className="eyebrow d-block mb-3">Category breakdown</span>
          {result.categoryBreakdown.map((row) => (
            <div className="category-breakdown-row" key={row.category}>
              <span className="label">{row.category}</span>
              <div className="test-progress-track">
                <div className="test-progress-fill" style={{ width: `${row.accuracy}%` }}></div>
              </div>
              <span className="value">{row.accuracy}%</span>
            </div>
          ))}
        </div>
      )}

      {/* Question-by-question review */}
      <div className="card-cp p-4 mb-4">
        <span className="eyebrow d-block mb-3">Answers &amp; explanations</span>

        {result.questions.map((q) => (
          <div className="result-question-card" key={q.questionId}>
            <div className="d-flex align-items-center gap-2 flex-wrap mb-2">
              <span className="text-muted small fw-semibold">Q{q.index + 1}</span>
              <span className={`chip ${aptitudeDifficultyChip[q.difficulty] || "chip-neutral"}`}>{q.difficulty}</span>
              <span className="chip chip-neutral">{q.category}</span>
              {q.isCorrect === true && (
                <span className="chip chip-easy">
                  <i className="bi bi-check-circle-fill me-1"></i>
                  Correct
                </span>
              )}
              {q.isCorrect === false && (
                <span className="chip chip-hard">
                  <i className="bi bi-x-circle-fill me-1"></i>
                  Incorrect
                </span>
              )}
              {q.isCorrect === null && <span className="chip chip-neutral">Not attempted</span>}
            </div>

            {q.passage && <div className="test-passage mb-3">{q.passage}</div>}

            <p className="question-text mb-3">{q.questionText}</p>

            <div className="d-flex flex-column gap-2">
              {q.options.map((opt) => {
                let stateClass = "";
                if (opt.label === q.correctOption) stateClass = "option-btn--correct";
                else if (opt.label === q.selectedOption) stateClass = "option-btn--incorrect";

                return (
                  <div key={opt.label} className={`option-btn option-btn--static ${stateClass}`}>
                    <span className="option-btn-label">{opt.label}</span>
                    <span>{opt.text}</span>
                    {opt.label === q.correctOption && <i className="bi bi-check-lg ms-auto text-sage"></i>}
                    {opt.label === q.selectedOption && opt.label !== q.correctOption && (
                      <i className="bi bi-x-lg ms-auto text-danger"></i>
                    )}
                  </div>
                );
              })}
            </div>

            {q.explanation && (
              <div className="explanation-box">
                <i className="bi bi-lightbulb-fill me-2 text-accent"></i>
                {q.explanation}
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="d-flex gap-2">
        <Link to="/aptitude" className="btn btn-primary">
          <i className="bi bi-arrow-left me-1"></i>
          Back to Aptitude
        </Link>
      </div>
    </div>
  );
};

export default AptitudeResult;
