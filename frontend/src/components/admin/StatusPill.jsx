const StatusPill = ({ active }) => (
  <span className={`admin-status-pill ${active ? "admin-status-pill--active" : "admin-status-pill--inactive"}`}>
    <i className={`bi ${active ? "bi-check-circle-fill" : "bi-dash-circle"}`}></i>
    {active ? "Active" : "Inactive"}
  </span>
);

export default StatusPill;
