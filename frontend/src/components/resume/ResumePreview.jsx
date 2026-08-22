// Deliberately plain, single-column and icon-free — this is the layout
// that gets printed / exported, so it's optimized for ATS parsing rather
// than visual flourish.
const Section = ({ title, children }) => (
  <div className="resume-preview-section">
    <h3 className="resume-preview-heading">{title}</h3>
    {children}
  </div>
);

const ResumePreview = ({ resume }) => {
  const { personalInfo, objective, education, skills, projects, experience, certifications, achievements } = resume;

  const contactLine = [personalInfo.location, personalInfo.phone, personalInfo.email, personalInfo.linkedin, personalInfo.github]
    .map((v) => v.trim())
    .filter(Boolean);

  const hasContent =
    personalInfo.fullName.trim() ||
    objective.trim() ||
    education.length ||
    skills.length ||
    projects.length ||
    experience.length ||
    certifications.length ||
    achievements.length;

  if (!hasContent) {
    return (
      <div className="resume-preview-empty">
        <i className="bi bi-file-earmark-text display-6 text-accent mb-3 d-block"></i>
        <p className="text-muted mb-0">Start filling in the form — your resume preview will build up here.</p>
      </div>
    );
  }

  return (
    <div className="resume-preview-doc" id="resume-preview-printable">
      <header className="resume-preview-header">
        <h1 className="resume-preview-name">{personalInfo.fullName.trim() || "Your Name"}</h1>
        {contactLine.length > 0 && <p className="resume-preview-contact">{contactLine.join("  |  ")}</p>}
      </header>

      {objective.trim() && (
        <Section title="Career Objective">
          <p className="resume-preview-text">{objective}</p>
        </Section>
      )}

      {education.length > 0 && (
        <Section title="Education">
          {education.map((edu) => (
            <div className="resume-preview-item" key={edu.id}>
              <div className="resume-preview-item-row">
                <span className="resume-preview-item-title">{edu.college || "College name"}</span>
                <span className="resume-preview-item-meta">{edu.year}</span>
              </div>
              <p className="resume-preview-text mb-0">
                {[edu.degree, edu.branch].filter(Boolean).join(", ")}
                {edu.cgpa && ` — CGPA: ${edu.cgpa}`}
              </p>
            </div>
          ))}
        </Section>
      )}

      {skills.length > 0 && (
        <Section title="Skills">
          <p className="resume-preview-text mb-0">{skills.join(", ")}</p>
        </Section>
      )}

      {projects.length > 0 && (
        <Section title="Projects">
          {projects.map((proj) => (
            <div className="resume-preview-item" key={proj.id}>
              <div className="resume-preview-item-row">
                <span className="resume-preview-item-title">{proj.name || "Project name"}</span>
              </div>
              {proj.description && <p className="resume-preview-text mb-1">{proj.description}</p>}
              {proj.technologies && <p className="resume-preview-text mb-0 fst-italic">Technologies: {proj.technologies}</p>}
            </div>
          ))}
        </Section>
      )}

      {experience.length > 0 && (
        <Section title="Experience / Internships">
          {experience.map((exp) => (
            <div className="resume-preview-item" key={exp.id}>
              <div className="resume-preview-item-row">
                <span className="resume-preview-item-title">
                  {exp.role || "Role"}
                  {exp.organization && ` — ${exp.organization}`}
                </span>
                <span className="resume-preview-item-meta">{exp.duration}</span>
              </div>
              {exp.description && <p className="resume-preview-text mb-0">{exp.description}</p>}
            </div>
          ))}
        </Section>
      )}

      {certifications.length > 0 && (
        <Section title="Certifications">
          <ul className="resume-preview-list">
            {certifications.map((cert) => (
              <li key={cert.id}>
                {cert.title}
                {cert.issuer && ` — ${cert.issuer}`}
                {cert.year && ` (${cert.year})`}
              </li>
            ))}
          </ul>
        </Section>
      )}

      {achievements.length > 0 && (
        <Section title="Achievements">
          <ul className="resume-preview-list">
            {achievements.map((ach) => (
              <li key={ach.id}>{ach.text}</li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
};

export default ResumePreview;
