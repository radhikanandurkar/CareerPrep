const InterviewTypeCard = ({ type, active, onSelect }) => (
  <button
    type="button"
    className={`category-card text-start w-100 ${active ? "category-card--active" : ""}`}
    onClick={onSelect}
  >
    <div className={`stat-card-icon stat-card-icon--${type.accent} mb-3`}>
      <i className={`bi ${type.icon}`}></i>
    </div>
    <h6 className="fw-semibold mb-1">{type.label}</h6>
    <p className="text-muted small mb-0">{type.description}</p>
  </button>
);

export default InterviewTypeCard;
