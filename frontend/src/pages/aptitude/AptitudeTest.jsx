import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, useParams, useBeforeUnload } from "react-router-dom";
import { getTest, saveAnswer, submitTest } from "../../services/aptitudeService.js";
import Timer from "../../components/aptitude/Timer.jsx";
import QuestionPalette from "../../components/aptitude/QuestionPalette.jsx";
import { aptitudeDifficultyChip } from "../../utils/aptitudeFormat.js";

const AptitudeTest = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [attempt, setAttempt] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Tracks how long the student has spent on the currently visible question,
  // so we can attribute time correctly when autosaving on navigation.
  const questionEnteredAt = useRef(Date.now());

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    getTest(id)
      .then((data) => {
        if (cancelled) return;
        if (data.redirectToResult) {
          navigate(`/aptitude/test/${id}/result`, { replace: true });
          return;
        }
        setAttempt(data);
        questionEnteredAt.current = Date.now();
      })
      .catch((err) => {
        if (!cancelled) setError(err.response?.data?.message || "Couldn't load this test. It may have expired.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id, navigate]);

  // Warn before an accidental tab close / refresh while a test is running.
  useBeforeUnload(
    useCallback(
      (e) => {
        if (attempt && attempt.status === "in-progress") {
          e.preventDefault();
          e.returnValue = "";
        }
      },
      [attempt]
    )
  );

  const currentQuestion = attempt?.questions[currentIndex];

  const answeredCount = useMemo(
    () => attempt?.questions.filter((q) => q.selectedOption).length || 0,
    [attempt]
  );
  const markedCount = useMemo(
    () => attempt?.questions.filter((q) => q.markedForReview).length || 0,
    [attempt]
  );

  // Persists a change to one question locally (so the UI is instant) and
  // fires the autosave call in the background.
  const persistAnswer = (index, patch, extra = {}) => {
    setAttempt((prev) => {
      if (!prev) return prev;
      const questions = prev.questions.map((q, i) => (i === index ? { ...q, ...patch } : q));
      return { ...prev, questions };
    });

    const q = attempt.questions[index];
    const timeSpentSeconds = extra.timeSpentSeconds ?? 0;
    saveAnswer(id, {
      questionId: q.questionId,
      selectedOption: patch.selectedOption !== undefined ? patch.selectedOption : q.selectedOption,
      markedForReview: patch.markedForReview !== undefined ? patch.markedForReview : q.markedForReview,
      timeSpentSeconds,
    }).catch(() => {
      // Autosave is best-effort — the final submit sends the full answer
      // state again, so a dropped autosave call isn't fatal.
    });
  };

  const goTo = (index) => {
    if (!attempt || index < 0 || index >= attempt.questions.length) return;
    const elapsed = Math.round((Date.now() - questionEnteredAt.current) / 1000);
    if (elapsed > 0) {
      const q = attempt.questions[currentIndex];
      saveAnswer(id, { questionId: q.questionId, timeSpentSeconds: elapsed }).catch(() => {});
    }
    questionEnteredAt.current = Date.now();
    setCurrentIndex(index);
  };

  const handleSelectOption = (label) => {
    persistAnswer(currentIndex, { selectedOption: label });
  };

  const handleClearResponse = () => {
    persistAnswer(currentIndex, { selectedOption: null });
  };

  const handleToggleReview = () => {
    persistAnswer(currentIndex, { markedForReview: !currentQuestion.markedForReview });
  };

  const doSubmit = useCallback(async () => {
    if (!attempt || submitting) return;
    setSubmitting(true);
    try {
      const answers = attempt.questions.map((q) => ({
        questionId: q.questionId,
        selectedOption: q.selectedOption,
        markedForReview: q.markedForReview,
      }));
      await submitTest(id, answers);
      navigate(`/aptitude/test/${id}/result`, { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Couldn't submit the test. Please try again.");
      setSubmitting(false);
    }
  }, [attempt, id, navigate, submitting]);

  if (loading) {
    return (
      <div className="card-cp p-5 text-center">
        <div className="spinner-border text-accent" role="status" aria-hidden="true"></div>
      </div>
    );
  }

  if (error && !attempt) {
    return (
      <div className="card-cp p-5 text-center">
        <i className="bi bi-exclamation-triangle display-6 text-accent mb-3 d-block"></i>
        <p className="text-muted mb-3">{error}</p>
        <button className="btn btn-primary btn-sm" onClick={() => navigate("/aptitude")}>
          Back to Aptitude
        </button>
      </div>
    );
  }

  if (!attempt) return null;

  const progressPercent = Math.round((answeredCount / attempt.totalQuestions) * 100);

  return (
    <div>
      <div className="test-runner-header mb-3">
        <div>
          <span className="eyebrow d-block mb-1">
            {attempt.category} · {attempt.difficulty}
          </span>
          <h5 className="font-display fw-bold mb-0">
            Question {currentIndex + 1} of {attempt.totalQuestions}
          </h5>
        </div>
        <Timer expiresAt={attempt.expiresAt} onExpire={doSubmit} />
      </div>

      <div className="test-progress-track mb-4">
        <div className="test-progress-fill" style={{ width: `${progressPercent}%` }}></div>
      </div>

      {error && <div className="alert alert-warning py-2 small">{error}</div>}

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card-cp p-4">
            <div className="d-flex align-items-center gap-2 mb-3">
              <span className={`chip ${aptitudeDifficultyChip[currentQuestion.difficulty] || "chip-neutral"}`}>
                {currentQuestion.difficulty}
              </span>
              <span className="chip chip-neutral">{currentQuestion.category}</span>
              {currentQuestion.markedForReview && (
                <span className="chip chip-medium">
                  <i className="bi bi-bookmark-fill me-1"></i>
                  Marked
                </span>
              )}
            </div>

            {currentQuestion.passage && <div className="test-passage mb-3">{currentQuestion.passage}</div>}

            <p className="question-text mb-4">{currentQuestion.questionText}</p>

            <div className="d-flex flex-column gap-2">
              {currentQuestion.options.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  className={`option-btn ${currentQuestion.selectedOption === opt.label ? "option-btn--selected" : ""}`}
                  onClick={() => handleSelectOption(opt.label)}
                >
                  <span className="option-btn-label">{opt.label}</span>
                  <span>{opt.text}</span>
                </button>
              ))}
            </div>

            <div className="d-flex flex-wrap gap-2 justify-content-between mt-4 pt-3 border-top border-cp-hairline">
              <div className="d-flex gap-2">
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  disabled={currentIndex === 0}
                  onClick={() => goTo(currentIndex - 1)}
                >
                  <i className="bi bi-chevron-left me-1"></i>
                  Previous
                </button>
                <button
                  type="button"
                  className="btn btn-outline-secondary btn-sm"
                  disabled={currentIndex === attempt.totalQuestions - 1}
                  onClick={() => goTo(currentIndex + 1)}
                >
                  Next
                  <i className="bi bi-chevron-right ms-1"></i>
                </button>
              </div>
              <div className="d-flex gap-2">
                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={handleClearResponse}>
                  Clear response
                </button>
                <button type="button" className="btn btn-accent btn-sm" onClick={handleToggleReview}>
                  <i className="bi bi-bookmark-fill me-1"></i>
                  {currentQuestion.markedForReview ? "Unmark" : "Mark for review"}
                </button>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-4">
          <div className="card-cp p-4 mb-3">
            <span className="eyebrow d-block mb-3">Question navigator</span>
            <QuestionPalette questions={attempt.questions} currentIndex={currentIndex} onJump={goTo} />
          </div>

          <div className="card-cp p-4">
            <p className="text-muted small mb-3">
              {answeredCount} answered · {markedCount} marked · {attempt.totalQuestions - answeredCount} remaining
            </p>
            <button
              type="button"
              className="btn btn-primary w-100"
              onClick={() => setConfirmSubmit(true)}
              disabled={submitting}
            >
              <i className="bi bi-send-check-fill me-1"></i>
              Submit test
            </button>
          </div>
        </div>
      </div>

      {confirmSubmit && (
        <div className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center p-3" style={{ background: "var(--cp-overlay)", zIndex: 1050 }}>
          <div className="card-cp p-4" style={{ maxWidth: 420, width: "100%" }}>
            <h5 className="font-display fw-bold mb-2">Submit this test?</h5>
            <p className="text-muted small mb-3">
              You've answered {answeredCount} of {attempt.totalQuestions} questions
              {attempt.totalQuestions - answeredCount > 0
                ? `, leaving ${attempt.totalQuestions - answeredCount} unattempted.`
                : "."}{" "}
              This can't be undone.
            </p>
            <div className="d-flex gap-2 justify-content-end">
              <button
                type="button"
                className="btn btn-outline-secondary btn-sm"
                onClick={() => setConfirmSubmit(false)}
                disabled={submitting}
              >
                Keep working
              </button>
              <button type="button" className="btn btn-primary btn-sm" onClick={doSubmit} disabled={submitting}>
                {submitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Submitting…
                  </>
                ) : (
                  "Submit test"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AptitudeTest;
