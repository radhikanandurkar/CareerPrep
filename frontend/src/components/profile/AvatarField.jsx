const getInitials = (name) =>
  name
    ? name
        .trim()
        .split(/\s+/)
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "U";

// Shows the student's avatar image when a valid URL is set, otherwise the
// same initials-circle style already used for the account icon in the
// navbar (see styles/navigation.css .avatar).
const AvatarField = ({ name, avatarUrl, editing, value, onChange, error }) => {
  const initials = getInitials(name);

  return (
    <div className="text-center">
      <div className="profile-avatar-wrap mb-3">
        <div className="profile-avatar-lg">
          {avatarUrl ? (
            <img src={avatarUrl} alt={`${name || "Student"}'s profile`} onError={(e) => (e.currentTarget.style.display = "none")} />
          ) : (
            <span>{initials}</span>
          )}
        </div>
      </div>

      {editing && (
        <div className="mb-2 text-start">
          <label className="form-label small" htmlFor="profile-avatar-url">
            <i className="bi bi-image me-1"></i>
            Profile photo URL
          </label>
          <input
            id="profile-avatar-url"
            type="url"
            className={`form-control form-control-sm ${error ? "is-invalid" : ""}`}
            placeholder="https://example.com/your-photo.jpg"
            value={value}
            onChange={(e) => onChange(e.target.value)}
          />
          {error && <div className="invalid-feedback">{error}</div>}
          <p className="text-muted small mb-0 mt-1">Paste a link to an image. Leave blank to use your initials.</p>
        </div>
      )}
    </div>
  );
};

export default AvatarField;
