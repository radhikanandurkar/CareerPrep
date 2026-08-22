import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { codingDifficultyMeta, getCategoryIcon } from "../../utils/codingFormat.js";

const ProblemCard = ({ problem, index = 0 }) => {
  const diff = codingDifficultyMeta[problem.difficulty] || {};
  const visibleTags = problem.tags?.slice(0, 3) || [];
  const extraTags = (problem.tags?.length || 0) - visibleTags.length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.3) }}
      className="h-100"
    >
      <div className="card-cp problem-card h-100 d-flex flex-column p-4">
        <div className="d-flex align-items-start gap-3 mb-3">
          <div className="problem-icon flex-shrink-0">
            <i className={`bi ${getCategoryIcon(problem.category)}`}></i>
          </div>
          <div className="min-w-0">
            <h3 className="problem-card-title mb-1">{problem.title}</h3>
            <div className="d-flex align-items-center gap-1 text-muted small">
              <i className="bi bi-tag"></i>
              <span className="text-truncate">{problem.category}</span>
            </div>
          </div>
        </div>

        <p className="text-muted small problem-card-desc mb-3">{problem.description}</p>

        <div className="d-flex flex-wrap gap-2 mb-3">
          {problem.difficulty && <span className={`chip ${diff.className}`}>{diff.label}</span>}
          <span className="chip chip-neutral">
            <i className="bi bi-clock me-1"></i>
            {problem.estimatedMinutes} min
          </span>
        </div>

        {visibleTags.length > 0 && (
          <div className="d-flex flex-wrap gap-2 mb-3">
            {visibleTags.map((tag) => (
              <span key={tag} className="chip chip-skill">
                {tag}
              </span>
            ))}
            {extraTags > 0 && <span className="chip chip-skill">+{extraTags}</span>}
          </div>
        )}

        <div className="mt-auto pt-2 border-top border-cp-hairline d-flex align-items-center justify-content-between">
          <div>
            <div className="fw-semibold">{problem.acceptanceRate}% acceptance</div>
            <div className="text-muted small">{problem.companies?.slice(0, 2).join(", ") || "Various companies"}</div>
          </div>
          <Link to={`/coding/${problem._id}`} className="btn btn-primary btn-sm">
            Solve
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default ProblemCard;
