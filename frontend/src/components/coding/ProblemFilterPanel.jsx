const ProblemFilterPanel = ({ filters, options, onChange, onClear, activeCount }) => {
  const toggleInArray = (key, value) => {
    const current = filters[key] || [];
    const next = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    onChange({ ...filters, [key]: next });
  };

  return (
    <div className="filter-panel">
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h5 className="fw-semibold mb-0">
          <i className="bi bi-sliders me-2 text-accent"></i>
          Filters
        </h5>
        {activeCount > 0 && (
          <button type="button" className="btn btn-link btn-sm p-0 text-decoration-none" onClick={onClear}>
            Clear all
          </button>
        )}
      </div>

      <div className="filter-group">
        <h6 className="filter-group-title">Difficulty</h6>
        <div className="d-flex flex-wrap gap-2">
          {(options.difficulties || []).map((level) => {
            const active = filters.difficulty.includes(level);
            return (
              <button
                key={level}
                type="button"
                className={`chip-toggle ${active ? "active" : ""}`}
                onClick={() => toggleInArray("difficulty", level)}
              >
                {level}
              </button>
            );
          })}
        </div>
      </div>

      <div className="filter-group">
        <h6 className="filter-group-title">Category</h6>
        <div className="d-flex flex-column gap-2">
          {(options.categories || []).map((cat) => (
            <label key={cat} className="filter-check">
              <input
                type="checkbox"
                checked={filters.category.includes(cat)}
                onChange={() => toggleInArray("category", cat)}
              />
              <span>{cat}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ProblemFilterPanel;
