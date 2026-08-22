const MAX_LENGTH = 500;

const ObjectiveForm = ({ value, onChange }) => (
  <div>
    <label className="form-label" htmlFor="resume-objective">
      Career Objective
    </label>
    <textarea
      id="resume-objective"
      className="form-control"
      rows={4}
      maxLength={MAX_LENGTH}
      placeholder="A focused, 2-3 sentence summary of who you are, what you're looking for, and the value you bring."
      value={value}
      onChange={(e) => onChange(e.target.value)}
    ></textarea>
    <p className="text-muted small mt-1 mb-0">{value.length} / {MAX_LENGTH} characters</p>
  </div>
);

export default ObjectiveForm;
