const Placeholder = ({ title, icon, description }) => (
  <div>
    <span className="eyebrow">{title}</span>
    <h2 className="font-display fw-bold mb-2">{title}</h2>
    <p className="text-muted mb-4" style={{ maxWidth: "48ch" }}>
      {description}
    </p>
    <div className="card-cp p-5 text-center">
      <i className={`bi ${icon} display-4 text-accent mb-3 d-block`}></i>
      <p className="text-muted mb-0">This section is coming soon.</p>
    </div>
  </div>
);

export default Placeholder;
