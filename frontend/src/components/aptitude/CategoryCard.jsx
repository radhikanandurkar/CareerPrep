import { categoryMeta } from "../../utils/aptitudeFormat.js";

const CategoryCard = ({ category, score, questionCount, active, onSelect }) => {
  const meta = categoryMeta[category] || categoryMeta.Mixed;

  return (
    <button
      type="button"
      className={`category-card text-start w-100 ${active ? "category-card--active" : ""}`}
      onClick={onSelect}
    >
      <div className={`stat-card-icon stat-card-icon--${meta.accent} mb-3`}>
        <i className={`bi ${meta.icon}`}></i>
      </div>
      <h6 className="fw-semibold mb-1">{category}</h6>
      {typeof score === "number" ? (
        <p className="text-muted small mb-2">Current score: {score}%</p>
      ) : (
        <p className="text-muted small mb-2">Any of the four topics</p>
      )}
      <p className="text-muted small mb-0">
        <i className="bi bi-collection me-1"></i>
        {questionCount} question{questionCount === 1 ? "" : "s"} available
      </p>
    </button>
  );
};

export default CategoryCard;
