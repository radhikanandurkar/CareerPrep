const EmptyState = ({ icon = "bi-inbox", title = "Nothing here yet", description, actionLabel, onAction }) => (
  <div className="admin-empty-state">
    <i className={`bi ${icon}`}></i>
    <p className="fw-semibold text-body mb-1">{title}</p>
    {description && <p className="mb-3 small">{description}</p>}
    {actionLabel && onAction && (
      <button type="button" className="btn btn-accent btn-sm" onClick={onAction}>
        <i className="bi bi-plus-lg me-1"></i>
        {actionLabel}
      </button>
    )}
  </div>
);

export default EmptyState;
