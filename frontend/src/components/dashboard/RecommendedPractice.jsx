import { Link } from "react-router-dom";

const RecommendedPractice = ({ items = [] }) => {
  if (!items.length) {
    return <p className="text-muted mb-0">You're all caught up — nice work.</p>;
  }

  return (
    <div className="d-flex flex-column gap-3">
      {items.map((item) => (
        <Link to={item.path} key={item.title} className="recommend-card text-decoration-none">
          <span className="recommend-card-icon">
            <i className={`bi ${item.icon}`}></i>
          </span>
          <div className="flex-grow-1">
            <p className="mb-0 fw-semibold recommend-card-title">{item.title}</p>
            <p className="mb-0 text-muted small">{item.reason}</p>
          </div>
          <i className="bi bi-arrow-right recommend-card-arrow"></i>
        </Link>
      ))}
    </div>
  );
};

export default RecommendedPractice;
