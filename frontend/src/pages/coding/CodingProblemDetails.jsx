import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  getCodingProblemById,
  checkProblemSolved,
  markProblemSolved,
  unmarkProblemSolved,
} from "../../services/codingService.js";
import { codingDifficultyMeta, getCategoryIcon } from "../../utils/codingFormat.js";
import { useAuth } from "../../context/AuthContext.jsx";

// Fetches a single problem from the Coding backend (GET /api/coding/:id,
// which accepts either the Mongo _id or the slug). The layout (statement,
// examples, constraints, companies sidebar) mirrors what a real "run code"
// panel will slot into once the backend + execution engine exist.
const CodingProblemDetails = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Solved status for the logged-in student — separate from the problem
  // fetch/error state above so a solved-check failure never blocks the page.
  const [solved, setSolved] = useState(false);
  const [solvedActionLoading, setSolvedActionLoading] = useState(false);
  const [solvedError, setSolvedError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    getCodingProblemById(id)
      .then((data) => {
        if (!cancelled) setProblem(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(
            err.response?.status === 404
              ? "This problem couldn't be found."
              : "Something went wrong loading this problem."
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  // Look up whether this student has already solved it — only once we know
  // they're logged in and the problem itself resolved successfully.
  useEffect(() => {
    if (!user || !problem) return;
    let cancelled = false;

    checkProblemSolved(id)
      .then((data) => {
        if (!cancelled) setSolved(data.solved);
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, [id, user, problem]);

  const toggleSolved = async () => {
    setSolvedActionLoading(true);
    setSolvedError("");
    try {
      if (solved) {
        await unmarkProblemSolved(id);
        setSolved(false);
      } else {
        await markProblemSolved(id);
        setSolved(true);
      }
    } catch {
      setSolvedError("Couldn't update solved status. Please try again.");
    } finally {
      setSolvedActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="card-cp p-5 text-center">
        <div className="spinner-border text-accent" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error || !problem) {
    return (
      <div className="card-cp p-5 text-center">
        <i className="bi bi-code-slash display-6 text-accent mb-3 d-block"></i>
        <p className="text-muted mb-3">{error || "This problem couldn't be found."}</p>
        <Link to="/coding" className="btn btn-primary btn-sm">
          Back to coding practice
        </Link>
      </div>
    );
  }

  const diff = codingDifficultyMeta[problem.difficulty] || {};

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <Link to="/coding" className="back-link mb-3">
        <i className="bi bi-arrow-left"></i>
        Back to coding practice
      </Link>

      <div className="card-cp p-4 p-md-5 mb-4">
        <div className="d-flex flex-wrap align-items-start gap-4">
          <div className="problem-icon problem-icon-lg flex-shrink-0">
            <i className={`bi ${getCategoryIcon(problem.category)}`}></i>
          </div>

          <div className="flex-grow-1 min-w-0">
            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
              <h1 className="font-display fw-bold mb-0 h3">{problem.title}</h1>
              <span className={`chip ${diff.className}`}>{diff.label}</span>
              {solved && (
                <span className="chip chip-solved">
                  <i className="bi bi-check-circle-fill me-1"></i>
                  Solved
                </span>
              )}
            </div>
            <div className="d-flex flex-wrap gap-3 text-muted small mb-3">
              <span>
                <i className="bi bi-tag me-1"></i>
                {problem.category}
              </span>
              <span>
                <i className="bi bi-clock me-1"></i>
                ~{problem.estimatedMinutes} min
              </span>
              <span>
                <i className="bi bi-graph-up me-1"></i>
                {problem.acceptanceRate}% acceptance
              </span>
            </div>
          </div>

          <div className="package-highlight text-center flex-shrink-0">
            <div className="text-muted small mb-1">Difficulty</div>
            <div className="fw-bold fs-4">{diff.label}</div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card-cp p-4 p-md-5 mb-4">
            <h5 className="fw-semibold mb-3">Problem statement</h5>
            <p className="text-secondary mb-0">{problem.statement}</p>
          </div>

          {problem.examples?.length > 0 && (
            <div className="card-cp p-4 p-md-5 mb-4">
              <h5 className="fw-semibold mb-4">Examples</h5>
              {problem.examples.map((ex, i) => (
                <div key={i} className="problem-example mb-3">
                  <div className="text-muted small fw-semibold mb-1">Example {i + 1}</div>
                  <pre className="problem-example-block mb-1">
                    <strong>Input:</strong> {ex.input}
                    {"\n"}
                    <strong>Output:</strong> {ex.output}
                  </pre>
                  {ex.explanation && <p className="text-muted small mb-0">{ex.explanation}</p>}
                </div>
              ))}
            </div>
          )}

          {problem.constraints?.length > 0 && (
            <div className="card-cp p-4 p-md-5">
              <h5 className="fw-semibold mb-3">Constraints</h5>
              <ul className="mb-0 text-secondary">
                {problem.constraints.map((c) => (
                  <li key={c}>
                    <code>{c}</code>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="col-lg-4">
          <div className="card-cp p-4 mb-4">
            <h6 className="fw-semibold mb-3">
              <i className="bi bi-speedometer2 me-2 text-accent"></i>
              Difficulty
            </h6>
            <span className={`chip ${diff.className}`}>{diff.label}</span>
          </div>

          {problem.tags?.length > 0 && (
            <div className="card-cp p-4 mb-4">
              <h6 className="fw-semibold mb-3">
                <i className="bi bi-bookmark me-2 text-accent"></i>
                Topics
              </h6>
              <div className="d-flex flex-wrap gap-2">
                {problem.tags.map((tag) => (
                  <span key={tag} className="chip chip-skill">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          {problem.companies?.length > 0 && (
            <div className="card-cp p-4 mb-4">
              <h6 className="fw-semibold mb-3">
                <i className="bi bi-building me-2 text-accent"></i>
                Asked by
              </h6>
              <div className="d-flex flex-wrap gap-2">
                {problem.companies.map((c) => (
                  <span key={c} className="chip chip-neutral">
                    {c}
                  </span>
                ))}
              </div>
            </div>
          )}

          {user && (
            <div className="card-cp p-4 mb-4 text-center">
              <h6 className="fw-semibold mb-3">
                <i className="bi bi-flag me-2 text-accent"></i>
                Your progress
              </h6>
              <button
                type="button"
                className={`btn w-100 ${solved ? "btn-outline-secondary" : "btn-primary"}`}
                onClick={toggleSolved}
                disabled={solvedActionLoading}
              >
                {solvedActionLoading ? (
                  <span className="spinner-border spinner-border-sm" role="status" aria-hidden="true"></span>
                ) : (
                  <>
                    <i className={`bi ${solved ? "bi-check-circle-fill" : "bi-circle"} me-1`}></i>
                    {solved ? "Solved" : "Mark as solved"}
                  </>
                )}
              </button>
              {solvedError && <p className="text-danger small mt-2 mb-0">{solvedError}</p>}
            </div>
          )}

          <div className="card-cp p-4 text-center">
            <p className="text-muted small mb-3">Code editor and submissions are coming soon.</p>
            <button type="button" className="btn btn-primary w-100" disabled>
              <i className="bi bi-play-fill me-1"></i>
              Start solving
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default CodingProblemDetails;
