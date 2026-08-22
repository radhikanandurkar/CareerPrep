const Pagination = ({ page, pages, total, onChange }) => {
  if (pages <= 1) return null;

  return (
    <div className="admin-pagination">
      <span className="text-muted small">
        Page {page} of {pages} &middot; {total} total
      </span>
      <div className="d-flex gap-2">
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm"
          onClick={() => onChange(page - 1)}
          disabled={page <= 1}
        >
          <i className="bi bi-chevron-left"></i> Prev
        </button>
        <button
          type="button"
          className="btn btn-outline-secondary btn-sm"
          onClick={() => onChange(page + 1)}
          disabled={page >= pages}
        >
          Next <i className="bi bi-chevron-right"></i>
        </button>
      </div>
    </div>
  );
};

export default Pagination;
