import { formatRelativeDate } from "../../utils/dateFormat.js";

const TYPE_ICON = {
  aptitude: "bi-calculator-fill",
  coding: "bi-code-slash",
  interview: "bi-camera-video-fill",
  resume: "bi-file-earmark-person-fill",
  streak: "bi-fire",
  other: "bi-check-circle-fill",
};

const TYPE_ACCENT = {
  aptitude: "sage",
  coding: "info",
  interview: "amber",
  resume: "sage",
  streak: "amber",
  other: "sage",
};

const RecentActivity = ({ items = [] }) => {
  if (!items.length) {
    return (
      <div className="text-center py-5">
        <i className="bi bi-inbox fs-3 text-muted d-block mb-2"></i>
        <p className="text-muted mb-0">No activity yet — start a practice session to see it here.</p>
      </div>
    );
  }

  return (
    <ul className="activity-timeline list-unstyled mb-0">
      {items.map((item, i) => (
        <li className="activity-timeline-item" key={`${item.title}-${i}`}>
          <span className={`activity-timeline-dot activity-timeline-dot--${TYPE_ACCENT[item.type] || "sage"}`}>
            <i className={`bi ${TYPE_ICON[item.type] || "bi-check-circle-fill"}`}></i>
          </span>
          <div className="activity-timeline-body">
            <p className="mb-0 fw-medium">{item.title}</p>
            {item.detail ? <p className="mb-0 text-muted small">{item.detail}</p> : null}
          </div>
          <span className="activity-timeline-time text-muted small">{formatRelativeDate(item.date)}</span>
        </li>
      ))}
    </ul>
  );
};

export default RecentActivity;
