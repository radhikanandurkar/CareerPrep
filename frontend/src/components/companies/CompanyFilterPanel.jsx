const CheckboxGroup = ({ title, options, selected, onToggle, emptyLabel }) => {
  if (!options?.length) return null;
  return (
    <div className="filter-group">
      <h6 className="filter-group-title">{title}</h6>
      <div className="d-flex flex-column gap-2">
        {options.map((option) => (
          <label key={option} className="filter-check">
            <input
              type="checkbox"
              checked={selected.includes(option)}
              onChange={() => onToggle(option)}
            />
            <span>{option}</span>
          </label>
        ))}
      </div>
      {!options.length && <p className="text-muted small mb-0">{emptyLabel}</p>}
    </div>
  );
};

const CompanyFilterPanel = ({ filters, options, onChange, onClear, activeCount }) => {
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
        <h6 className="filter-group-title">Drive status</h6>
        <div className="d-flex flex-wrap gap-2">
          {(options.statuses || []).map((s) => {
            const active = filters.status.includes(s);
            return (
              <button
                key={s}
                type="button"
                className={`chip-toggle ${active ? "active" : ""}`}
                onClick={() => toggleInArray("status", s)}
              >
                {s}
              </button>
            );
          })}
        </div>
      </div>

      <div className="filter-group">
        <h6 className="filter-group-title">Your CGPA</h6>
        <input
          type="number"
          min="0"
          max="10"
          step="0.1"
          className="form-control form-control-sm"
          placeholder="e.g. 7.5"
          value={filters.cgpa}
          onChange={(e) => onChange({ ...filters, cgpa: e.target.value })}
        />
        <p className="text-muted small mt-1 mb-0">Shows companies whose CGPA cutoff you meet.</p>
      </div>

      <CheckboxGroup
        title="Industry"
        options={options.industries}
        selected={filters.industry}
        onToggle={(v) => toggleInArray("industry", v)}
      />

      <CheckboxGroup
        title="Location"
        options={options.locations}
        selected={filters.location}
        onToggle={(v) => toggleInArray("location", v)}
      />

      <CheckboxGroup
        title="Skills"
        options={options.skills}
        selected={filters.skills}
        onToggle={(v) => toggleInArray("skills", v)}
      />
    </div>
  );
};

export default CompanyFilterPanel;
