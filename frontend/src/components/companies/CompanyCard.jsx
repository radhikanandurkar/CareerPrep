import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { formatPackage, difficultyMeta, initialsFromName } from "../../utils/companyFormat.js";

const CompanyCard = ({ company, index = 0 }) => {
  const visibleSkills = company.skills?.slice(0, 4) || [];
  const extraSkills = (company.skills?.length || 0) - visibleSkills.length;
  const diff = difficultyMeta[company.difficulty] || {};

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.3) }}
      className="h-100"
    >
      <div className="card-cp company-card h-100 d-flex flex-column p-4">
        <div className="d-flex align-items-start gap-3 mb-3">
          <div className="company-logo flex-shrink-0">
            {company.logo ? (
              <img src={company.logo} alt={`${company.name} logo`} />
            ) : (
              <span>{initialsFromName(company.name)}</span>
            )}
          </div>
          <div className="min-w-0">
            <h3 className="company-card-title mb-1">{company.name}</h3>
            <div className="d-flex align-items-center gap-1 text-muted small">
              <i className="bi bi-geo-alt"></i>
              <span className="text-truncate">{company.location}</span>
            </div>
          </div>
        </div>

        <p className="text-muted small company-card-desc mb-3">{company.description}</p>

        <div className="d-flex flex-wrap gap-2 mb-3">
          <span className="chip chip-neutral">
            <i className="bi bi-diagram-3 me-1"></i>
            {company.industry}
          </span>
          {company.difficulty && (
            <span className={`chip ${diff.className}`}>
              <i className="bi bi-speedometer2 me-1"></i>
              {diff.label}
            </span>
          )}
        </div>

        {visibleSkills.length > 0 && (
          <div className="d-flex flex-wrap gap-2 mb-3">
            {visibleSkills.map((skill) => (
              <span key={skill} className="chip chip-skill">
                {skill}
              </span>
            ))}
            {extraSkills > 0 && <span className="chip chip-skill">+{extraSkills}</span>}
          </div>
        )}

        <div className="mt-auto pt-2 border-top border-cp-hairline d-flex align-items-center justify-content-between">
          <div>
            <div className="fw-semibold">{formatPackage(company.package)}</div>
            <div className="text-muted small">Min CGPA {company.minimumCGPA}</div>
          </div>
          <Link to={`/companies/${company._id}`} className="btn btn-primary btn-sm">
            View details
          </Link>
        </div>
      </div>
    </motion.div>
  );
};

export default CompanyCard;
