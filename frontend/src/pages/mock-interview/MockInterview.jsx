import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import InterviewTypeCard from "../../components/mock-interview/InterviewTypeCard.jsx";
import { INTERVIEW_TYPES, INTERVIEW_DIFFICULTIES, DIFFICULTY_META } from "../../data/interviewQuestions.js";
import { getInterviewQuestions as fetchInterviewQuestions, submitInterviewResult } from "../../services/interviewService.js";

const STAGE = {
  SETUP: "setup",
  SESSION: "session",
  COMPLETE: "complete",
};

const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -12 },
  transition: { duration: 0.3 },
};

const MockInterview = () => {
  const [stage, setStage] = useState(STAGE.SETUP);

  // Setup selections
  const [type, setType] = useState("HR");
  const [difficulty, setDifficulty] = useState("Easy");

  // Preview question bank for the selected type/difficulty (setup screen only)
  const [previewQuestions, setPreviewQuestions] = useState([]);
  const [previewLoading, setPreviewLoading] = useState(true);
  const [previewError, setPreviewError] = useState("");

  // Active session state
  const [questions, setQuestions] = useState([]); // question objects from the API
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState([]); // string per question, index-aligned

  // Start / retry loading + error state (shown on the setup screen)
  const [starting, setStarting] = useState(false);
  const [sessionError, setSessionError] = useState("");

  // Finish / submit loading + error state (shown on the session screen)
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const selectedType = useMemo(() => INTERVIEW_TYPES.find((t) => t.id === type), [type]);
  const estimatedMinutes = previewQuestions.length * DIFFICULTY_META[difficulty].minutesPerQuestion;

  const answeredCount = answers.filter((a) => a && a.trim().length > 0).length;

  // Load the question bank preview whenever the type/difficulty selection changes
  useEffect(() => {
    let cancelled = false;
    setPreviewLoading(true);
    setPreviewError("");

    fetchInterviewQuestions(type, difficulty)
      .then((data) => {
        if (cancelled) return;
        setPreviewQuestions(data.questions || []);
      })
      .catch((err) => {
        if (cancelled) return;
        setPreviewQuestions([]);
        setPreviewError(err.response?.data?.message || "Couldn't load questions for this selection.");
      })
      .finally(() => {
        if (!cancelled) setPreviewLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [type, difficulty]);

  // Shared by "Start interview" and "Retry same setup" — fetches fresh
  // questions for the current type/difficulty and begins a session.
  const beginSession = async () => {
    setSessionError("");
    setStarting(true);
    try {
      const data = await fetchInterviewQuestions(type, difficulty);
      const qs = data.questions || [];
      if (qs.length === 0) {
        setSessionError("No questions are available for this type and difficulty yet. Try a different combination.");
        return;
      }
      setQuestions(qs);
      setAnswers(new Array(qs.length).fill(""));
      setCurrentIndex(0);
      setSubmitError("");
      setStage(STAGE.SESSION);
    } catch (err) {
      setSessionError(err.response?.data?.message || "Couldn't load interview questions. Please try again.");
    } finally {
      setStarting(false);
    }
  };

  const handleStart = () => {
    beginSession();
  };

  const handleAnswerChange = (value) => {
    setAnswers((prev) => {
      const next = [...prev];
      next[currentIndex] = value;
      return next;
    });
  };

  const goTo = (index) => {
    if (index < 0 || index >= questions.length) return;
    setCurrentIndex(index);
  };

  const handleFinish = async () => {
    setSubmitError("");
    setSubmitting(true);
    try {
      await submitInterviewResult({
        category: type,
        difficulty,
        answers: questions.map((q, i) => ({ question: q.question, answer: answers[i] || "" })),
      });
      setStage(STAGE.COMPLETE);
    } catch (err) {
      setSubmitError(err.response?.data?.message || "Couldn't submit your interview. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRestart = () => {
    setStage(STAGE.SETUP);
    setQuestions([]);
    setAnswers([]);
    setCurrentIndex(0);
    setSubmitError("");
  };

  const handleRetrySame = () => {
    beginSession();
  };

  const progressPercent = questions.length ? Math.round(((currentIndex + 1) / questions.length) * 100) : 0;
  const isLastQuestion = currentIndex === questions.length - 1;

  return (
    <div>
      <AnimatePresence mode="wait">
        {stage === STAGE.SETUP && (
          <motion.div key="setup" {...fadeUp}>
            <div className="d-flex align-items-start gap-3 mb-4">
              <div className="dashboard-greeting-icon">
                <i className="bi bi-camera-video-fill"></i>
              </div>
              <div>
                <span className="eyebrow">Mock Interview</span>
                <h2 className="font-display fw-bold mb-1">Practice a mock interview</h2>
                <p className="text-muted mb-0" style={{ maxWidth: "62ch" }}>
                  Choose an interview type and difficulty, then work through a one-question-at-a-time session. Your
                  answers stay on this screen for you to review — nothing is scored yet.
                </p>
              </div>
            </div>

            {/* Interview type picker */}
            <div className="row g-3 mb-4">
              {INTERVIEW_TYPES.map((t) => (
                <div className="col-12 col-md-4" key={t.id}>
                  <InterviewTypeCard type={t} active={type === t.id} onSelect={() => setType(t.id)} />
                </div>
              ))}
            </div>

            {/* Difficulty + info card */}
            <div className="card-cp p-4 mb-4">
              <span className="eyebrow d-block mb-3">Interview setup</span>

              <div className="row g-4">
                <div className="col-md-6">
                  <label className="form-label d-block">Difficulty</label>
                  <div className="d-flex flex-wrap gap-2">
                    {INTERVIEW_DIFFICULTIES.map((d) => (
                      <button
                        key={d}
                        type="button"
                        className={`btn btn-sm ${difficulty === d ? "btn-primary" : "btn-outline-secondary"}`}
                        onClick={() => setDifficulty(d)}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="col-md-6 d-flex flex-column justify-content-between">
                  <p className="text-muted small mb-3">
                    <i className="bi bi-collection me-1"></i>
                    {previewLoading ? (
                      "Loading questions…"
                    ) : previewError ? (
                      previewError
                    ) : (
                      <>
                        {previewQuestions.length} question{previewQuestions.length === 1 ? "" : "s"} · ~
                        {estimatedMinutes} min
                      </>
                    )}
                  </p>
                  <button
                    type="button"
                    className="btn btn-primary"
                    disabled={previewLoading || starting || previewQuestions.length === 0}
                    onClick={handleStart}
                  >
                    {starting ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Starting…
                      </>
                    ) : (
                      <>
                        <i className="bi bi-play-fill me-1"></i>
                        Start interview
                      </>
                    )}
                  </button>
                  {sessionError && <p className="text-danger small mt-2 mb-0">{sessionError}</p>}
                </div>
              </div>

              <hr className="my-4" style={{ borderColor: "var(--cp-border-hairline)" }} />

              {/* Interview information card */}
              <div className="mock-interview-info">
                <div className={`stat-card-icon stat-card-icon--${selectedType.accent} mb-3`}>
                  <i className={`bi ${selectedType.icon}`}></i>
                </div>
                <h6 className="fw-semibold mb-1">
                  {selectedType.label} interview · <span className="text-muted fw-normal">{difficulty}</span>
                </h6>
                <p className="text-muted small mb-3">{selectedType.description}</p>
                <ul className="mock-interview-info-list">
                  <li>
                    <i className="bi bi-check2 me-2"></i>
                    Questions are answered one at a time — you can move back and forth freely.
                  </li>
                  <li>
                    <i className="bi bi-check2 me-2"></i>
                    Type your answer in your own words, just like you would out loud.
                  </li>
                  <li>
                    <i className="bi bi-check2 me-2"></i>
                    Finish anytime to see a summary of your session.
                  </li>
                </ul>
              </div>
            </div>
          </motion.div>
        )}

        {stage === STAGE.SESSION && questions.length > 0 && (
          <motion.div key="session" {...fadeUp}>
            <div className="test-runner-header mb-3">
              <div>
                <span className="eyebrow d-block mb-1">
                  {type} · {difficulty}
                </span>
                <h5 className="font-display fw-bold mb-0">
                  Question {currentIndex + 1} of {questions.length}
                </h5>
              </div>
              <span className={`chip ${DIFFICULTY_META[difficulty].chip}`}>{difficulty}</span>
            </div>

            <div className="test-progress-track mb-4">
              <div className="test-progress-fill" style={{ width: `${progressPercent}%` }}></div>
            </div>

            <div className="card-cp p-4 mb-4">
              <AnimatePresence mode="wait">
                <motion.div
                  key={currentIndex}
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="d-flex align-items-center gap-2 mb-3">
                    <span className="chip chip-neutral">{type}</span>
                    <span className={`chip ${DIFFICULTY_META[difficulty].chip}`}>{difficulty}</span>
                  </div>

                  <p className="question-text mb-3">{questions[currentIndex].question}</p>

                  <label className="form-label" htmlFor="answerArea">
                    Your answer
                  </label>
                  <textarea
                    id="answerArea"
                    className="form-control mock-interview-textarea"
                    rows={7}
                    placeholder="Type your answer here..."
                    value={answers[currentIndex] || ""}
                    onChange={(e) => handleAnswerChange(e.target.value)}
                  ></textarea>
                </motion.div>
              </AnimatePresence>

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
                    disabled={isLastQuestion}
                    onClick={() => goTo(currentIndex + 1)}
                  >
                    Next
                    <i className="bi bi-chevron-right ms-1"></i>
                  </button>
                </div>
                <button type="button" className="btn btn-accent btn-sm" onClick={handleFinish} disabled={submitting}>
                  {submitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                      Submitting…
                    </>
                  ) : (
                    <>
                      <i className="bi bi-send-check-fill me-1"></i>
                      Finish interview
                    </>
                  )}
                </button>
              </div>
            </div>

            {submitError && <div className="alert alert-warning py-2 small">{submitError}</div>}

            <p className="text-muted small">
              {answeredCount} of {questions.length} question{questions.length === 1 ? "" : "s"} answered so far.
            </p>
          </motion.div>
        )}

        {stage === STAGE.COMPLETE && (
          <motion.div key="complete" {...fadeUp}>
            <span className="eyebrow">Mock Interview</span>
            <h2 className="font-display fw-bold mb-1">Interview complete</h2>
            <p className="text-muted mb-4" style={{ maxWidth: "62ch" }}>
              Nice work finishing the {type} · {difficulty} session. Here's a quick summary — scoring and AI
              feedback are coming in a future update.
            </p>

            <div className="row g-4 mb-4">
              <div className="col-sm-6 col-lg-4">
                <div className="card-cp p-4 h-100">
                  <div className="stat-card-icon stat-card-icon--sage mb-3">
                    <i className="bi bi-list-ol"></i>
                  </div>
                  <p className="stat-card-label text-muted small mb-1">Questions</p>
                  <p className="font-display fw-bold fs-4 mb-0">{questions.length}</p>
                </div>
              </div>
              <div className="col-sm-6 col-lg-4">
                <div className="card-cp p-4 h-100">
                  <div className="stat-card-icon stat-card-icon--sage mb-3">
                    <i className="bi bi-check-circle-fill"></i>
                  </div>
                  <p className="stat-card-label text-muted small mb-1">Answered</p>
                  <p className="font-display fw-bold fs-4 mb-0">
                    {answeredCount} / {questions.length}
                  </p>
                </div>
              </div>
              <div className="col-sm-6 col-lg-4">
                <div className="card-cp p-4 h-100">
                  <div className="stat-card-icon stat-card-icon--amber mb-3">
                    <i className="bi bi-bar-chart-fill"></i>
                  </div>
                  <p className="stat-card-label text-muted small mb-1">Type · Difficulty</p>
                  <p className="font-display fw-bold fs-5 mb-0">
                    {type} · {difficulty}
                  </p>
                </div>
              </div>
            </div>

            <div className="card-cp p-4 mb-4">
              <span className="eyebrow d-block mb-3">Your answers</span>
              {questions.map((q, i) => (
                <div className="result-question-card" key={q._id || i}>
                  <div className="d-flex align-items-center gap-2 flex-wrap mb-2">
                    <span className="text-muted small fw-semibold">Q{i + 1}</span>
                    {answers[i]?.trim() ? (
                      <span className="chip chip-easy">
                        <i className="bi bi-check-circle-fill me-1"></i>
                        Answered
                      </span>
                    ) : (
                      <span className="chip chip-neutral">Skipped</span>
                    )}
                  </div>
                  <p className="question-text mb-2">{q.question}</p>
                  <p className="mock-interview-answer-review mb-0">
                    {answers[i]?.trim() || <span className="text-muted">No answer provided.</span>}
                  </p>
                </div>
              ))}
            </div>

            <div className="d-flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary" onClick={handleRestart} disabled={starting}>
                <i className="bi bi-arrow-left me-1"></i>
                New interview setup
              </button>
              <button type="button" className="btn btn-outline-secondary" onClick={handleRetrySame} disabled={starting}>
                {starting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Loading…
                  </>
                ) : (
                  <>
                    <i className="bi bi-arrow-repeat me-1"></i>
                    Retry same setup
                  </>
                )}
              </button>
            </div>
            {sessionError && <p className="text-danger small mt-2 mb-0">{sessionError}</p>}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default MockInterview;
