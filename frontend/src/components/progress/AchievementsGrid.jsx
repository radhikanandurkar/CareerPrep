// Displays every achievement badge, earned or not. Reuses the existing
// chip/stat-card-icon design tokens (sage = earned, neutral = locked) so
// nothing new is added to the stylesheet.
const AchievementsGrid = ({ achievements = [] }) => (
  <div className="row g-3">
    {achievements.map((achievement) => (
      <div className="col-sm-6 col-lg-4" key={achievement.key}>
        <div
          className={`card-cp p-3 h-100 d-flex flex-row align-items-center gap-3 ${
            achievement.earned ? "" : "opacity-75"
          }`}
        >
          <div
            className="stat-card-icon flex-shrink-0"
            style={
              achievement.earned
                ? { background: "var(--cp-sage-tint)", color: "var(--cp-sage-dark)" }
                : { background: "var(--cp-bg-alt)", color: "var(--cp-text-muted)" }
            }
          >
            <i className={`bi ${achievement.earned ? achievement.icon : "bi-lock-fill"}`}></i>
          </div>
          <div className="min-w-0">
            <p className="mb-0 fw-semibold">{achievement.label}</p>
            <p className="mb-0 text-muted small">{achievement.description}</p>
          </div>
          {achievement.earned && (
            <span className="chip chip-easy ms-auto flex-shrink-0">
              <i className="bi bi-check-lg"></i>
            </span>
          )}
        </div>
      </div>
    ))}
  </div>
);

export default AchievementsGrid;
