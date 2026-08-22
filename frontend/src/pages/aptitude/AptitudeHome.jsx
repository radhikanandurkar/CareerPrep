import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { getAptitudeMeta, getTestHistory, startTest } from "../../services/aptitudeService.js";
import { getMyProgress } from "../../services/progressService.js";
import CategoryCard from "../../components/aptitude/CategoryCard.jsx";
import RecentAttemptsList from "../../components/aptitude/RecentAttemptsList.jsx";

const CATEGORIES = ["Quantitative", "Logical Reasoning", "Verbal", "Data Interpretation", "Mixed"];
const DIFFICULTIES = ["Easy", "Medium", "Hard", "Mixed"];
const QUESTION_COUNTS = [5, 10, 15, 20];

const PROGRESS_FIELD = {
  Quantitative: "quant",
  "Logical Reasoning": "logical",
  Verbal: "verbal",
  "Data Interpretation": "dataInterpretation",
};

const AptitudeHome = () => {
  const navigate = useNavigate();

  const [meta, setMeta] = useState(null);
  const [progress, setProgress] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [category, setCategory] = useState("Mixed");
  const [difficulty, setDifficulty] = useState("Mixed");
  const [numQuestions, setNumQuestions] = useState(10);

  const [starting, setStarting] = useState(false);
  const [startError, setStartError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    Promise.all([getAptitudeMeta(), getMyProgress(), getTestHistory({ limit: 5 })])
      .then(([metaData, progressData, historyData]) => {
        if (cancelled) return;
        setMeta(metaData);
        setProgress(progressData);
        setAttempts(historyData.attempts);
      })
      .catch(() => {
        if (!cancelled) setError("Couldn't load the aptitude module right now. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const availableForSelection = useMemo(() => {
    if (!meta) return 0;
    if (category === "Mixed") {
      return Object.values(meta.availability).reduce(
        (sum, row) => sum + (difficulty === "Mixed" ? row.total : row[difficulty] || 0),
        0
      );
    }
    const row = meta.availability[category];
    if (!row) return 0;
    return difficulty === "Mixed" ? row.total : row[difficulty] || 0;
  }, [meta, category, difficulty]);

  const handleStart = async () => {
    setStarting(true);
    setStartError("");
    try {
      const attempt = await startTest({ category, difficulty, numQuestions });
      navigate(`/aptitude/test/${attempt.id}`);
    } catch (err) {
      setStartError(err.response?.data?.message || "Couldn't start the test right now. Please try again.");
      setStarting(false);
    }
  };

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="d-flex align-items-start gap-3 mb-4"
      >
        <div className="dashboard-greeting-icon">
          <i className="bi bi-calculator-fill"></i>
        </div>
        <div>
          <span className="eyebrow">Aptitude</span>
          <h2 className="font-display fw-bold mb-1">Practice aptitude tests</h2>
          <p className="text-muted mb-0" style={{ maxWidth: "62ch" }}>
            Pick a topic and difficulty, then work through a timed MCQ set modeled on real placement drives. Your
            score updates your readiness automatically.
          </p>
        </div>
      </motion.div>

      {loading && (
        <div className="card-cp p-5 text-center">
          <div className="spinner-border text-accent" role="status" aria-hidden="true"></div>
        </div>
      )}

      {!loading && error && (
        <div className="card-cp p-5 text-center">
          <i className="bi bi-exclamation-triangle display-6 text-accent mb-3 d-block"></i>
          <p className="text-muted mb-0">{error}</p>
        </div>
      )}

      {!loading && !error && meta && progress && (
        <>
          {/* Category picker */}
          <div className="row g-3 mb-4">
            {CATEGORIES.map((cat) => (
              <div className="col-6 col-lg-4 col-xl" key={cat}>
                <CategoryCard
                  category={cat}
                  score={cat === "Mixed" ? undefined : progress.aptitude[PROGRESS_FIELD[cat]]}
                  questionCount={cat === "Mixed" ? meta.categories.reduce((s, c) => s + meta.availability[c].total, 0) : meta.availability[cat]?.total || 0}
                  active={category === cat}
                  onSelect={() => setCategory(cat)}
                />
              </div>
            ))}
          </div>

          {/* Test setup */}
          <div className="card-cp p-4 mb-4">
            <span className="eyebrow d-block mb-3">Test setup</span>

            <div className="row g-4">
              <div className="col-md-4">
                <label className="form-label d-block">Difficulty</label>
                <div className="d-flex flex-wrap gap-2">
                  {DIFFICULTIES.map((d) => (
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

              <div className="col-md-4">
                <label className="form-label d-block" htmlFor="numQuestions">
                  Number of questions
                </label>
                <select
                  id="numQuestions"
                  className="form-select"
                  value={numQuestions}
                  onChange={(e) => setNumQuestions(Number(e.target.value))}
                >
                  {QUESTION_COUNTS.map((n) => (
                    <option key={n} value={n}>
                      {n} questions (~{Math.round((n * 72) / 60)} min)
                    </option>
                  ))}
                </select>
              </div>

              <div className="col-md-4 d-flex flex-column justify-content-between">
                <p className="text-muted small mb-3">
                  <i className="bi bi-collection me-1"></i>
                  {availableForSelection} question{availableForSelection === 1 ? "" : "s"} available for this
                  combination.
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  disabled={starting || availableForSelection === 0}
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
                      Start test
                    </>
                  )}
                </button>
              </div>
            </div>

            {startError && <p className="text-danger small mt-3 mb-0">{startError}</p>}
            {availableForSelection === 0 && !startError && (
              <p className="text-muted small mt-3 mb-0">
                No questions match this combination yet — try a different category or difficulty.
              </p>
            )}
          </div>

          {/* Recent attempts */}
          <div className="card-cp p-4">
            <span className="eyebrow d-block mb-3">Recent attempts</span>
            <RecentAttemptsList attempts={attempts} />
          </div>
        </>
      )}
    </div>
  );
};

export default AptitudeHome;
