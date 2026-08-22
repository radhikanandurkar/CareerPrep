// Shared "list of entries" chrome for every repeatable Resume Builder
// section (Education, Projects, Experience, Certifications, Achievements).
// Each caller supplies its own field layout via `renderFields`, keeping the
// add/remove/validation plumbing in one place.
const hasAnyValue = (entry) =>
  Object.entries(entry).some(([key, value]) => key !== "id" && typeof value === "string" && value.trim().length > 0);

const EntryListSection = ({ entries, onChange, createEntry, validate, renderFields, addLabel, emptyHint, emptyIcon }) => {
  const updateEntry = (id, patch) => {
    onChange(entries.map((entry) => (entry.id === id ? { ...entry, ...patch } : entry)));
  };

  const removeEntry = (id) => {
    onChange(entries.filter((entry) => entry.id !== id));
  };

  const addEntry = () => {
    onChange([...entries, createEntry()]);
  };

  return (
    <div>
      {entries.length === 0 && (
        <div className="resume-empty-hint mb-3">
          <i className={`bi ${emptyIcon} me-2`}></i>
          {emptyHint}
        </div>
      )}

      <div className="d-flex flex-column gap-3 mb-3">
        {entries.map((entry, index) => {
          const errors = validate(entry);
          const touched = hasAnyValue(entry);
          return (
            <div className="resume-entry-card" key={entry.id}>
              <div className="d-flex align-items-center justify-content-between mb-2">
                <span className="text-muted small fw-semibold">#{index + 1}</span>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary resume-entry-remove"
                  onClick={() => removeEntry(entry.id)}
                >
                  <i className="bi bi-trash3 me-1"></i>
                  Remove
                </button>
              </div>
              {renderFields(entry, touched ? errors : {}, (patch) => updateEntry(entry.id, patch))}
            </div>
          );
        })}
      </div>

      <button type="button" className="btn btn-outline-secondary btn-sm" onClick={addEntry}>
        <i className="bi bi-plus-lg me-1"></i>
        {addLabel}
      </button>
    </div>
  );
};

export default EntryListSection;
