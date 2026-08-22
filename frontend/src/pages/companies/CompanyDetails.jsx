import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { getCompanyById } from "../../services/companyService.js";
import {
  formatPackage,
  difficultyMeta,
  statusMeta,
  initialsFromName,
  formatDate,
} from "../../utils/companyFormat.js";

const CompanyDetails = () => {
  const { id } = useParams();
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    getCompanyById(id)
      .then((data) => {
        if (!cancelled) setCompany(data);
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err.response?.status === 404 ? "This company couldn't be found." : "Something went wrong loading this company.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="card-cp p-5 text-center">
        <div className="spinner-border text-accent" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error || !company) {
    return (
      <div className="card-cp p-5 text-center">
        <i className="bi bi-building-x display-6 text-accent mb-3 d-block"></i>
        <p className="text-muted mb-3">{error || "This company couldn't be found."}</p>
        <Link to="/companies" className="btn btn-primary btn-sm">
          Back to companies
        </Link>
      </div>
    );
  }

  const diff = difficultyMeta[company.difficulty] || {};
  const status = statusMeta[company.status] || {};

  return (
    <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <Link to="/companies" className="back-link mb-3">
        <i className="bi bi-arrow-left"></i>
        Back to companies
      </Link>

      <div className="card-cp p-4 p-md-5 mb-4">
        <div className="d-flex flex-wrap align-items-start gap-4">
          <div className="company-logo company-logo-lg flex-shrink-0">
            {company.logo ? <img src={company.logo} alt={`${company.name} logo`} /> : <span>{initialsFromName(company.name)}</span>}
          </div>

          <div className="flex-grow-1 min-w-0">
            <div className="d-flex flex-wrap align-items-center gap-2 mb-2">
              <h1 className="font-display fw-bold mb-0 h3">{company.name}</h1>
              {company.status && <span className={`chip ${status.className}`}>{status.label}</span>}
            </div>
            <div className="d-flex flex-wrap gap-3 text-muted small mb-3">
              <span>
                <i className="bi bi-diagram-3 me-1"></i>
                {company.industry}
              </span>
              <span>
                <i className="bi bi-geo-alt me-1"></i>
                {company.location}
              </span>
              {company.driveDate && (
                <span>
                  <i className="bi bi-calendar-event me-1"></i>
                  Drive on {formatDate(company.driveDate)}
                </span>
              )}
            </div>
            {company.website && (
              <a href={company.website} target="_blank" rel="noreferrer" className="btn btn-accent btn-sm">
                Visit website
                <i className="bi bi-box-arrow-up-right ms-2"></i>
              </a>
            )}
          </div>

          <div className="package-highlight text-center flex-shrink-0">
            <div className="text-muted small mb-1">Package</div>
            <div className="fw-bold fs-4">{formatPackage(company.package)}</div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-8">
          <div className="card-cp p-4 p-md-5 mb-4">
            <h5 className="fw-semibold mb-3">About the company</h5>
            <p className="text-secondary mb-0">{company.description}</p>
          </div>

          {company.selectionRounds?.length > 0 && (
            <div className="card-cp p-4 p-md-5 mb-4">
              <h5 className="fw-semibold mb-4">Selection rounds</h5>
              <ol className="rounds-timeline">
                {company.selectionRounds.map((round, i) => (
                  <li key={round}>
                    <span className="rounds-index">{i + 1}</span>
                    <span>{round}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {company.skills?.length > 0 && (
            <div className="card-cp p-4 p-md-5">
              <h5 className="fw-semibold mb-3">Skills required</h5>
              <div className="d-flex flex-wrap gap-2">
                {company.skills.map((skill) => (
                  <span key={skill} className="chip chip-skill">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="col-lg-4">
          <div className="card-cp p-4 mb-4">
            <h6 className="fw-semibold mb-3">
              <i className="bi bi-speedometer2 me-2 text-accent"></i>
              Difficulty
            </h6>
            <span className={`chip ${diff.className}`}>{diff.label}</span>
          </div>

          <div className="card-cp p-4 mb-4">
            <h6 className="fw-semibold mb-3">
              <i className="bi bi-mortarboard me-2 text-accent"></i>
              Eligibility
            </h6>
            <ul className="list-unstyled mb-0 d-flex flex-column gap-2 small">
              <li>
                <span className="text-muted">Minimum CGPA:</span> <strong>{company.minimumCGPA}</strong>
              </li>
              <li>
                <span className="text-muted">Branches:</span>{" "}
                <strong>
                  {company.eligibility?.branches?.length ? company.eligibility.branches.join(", ") : "Open to all branches"}
                </strong>
              </li>
              <li>
                <span className="text-muted">Max backlogs:</span> <strong>{company.eligibility?.maxBacklogs ?? 0}</strong>
              </li>
              {company.eligibility?.graduationYears?.length > 0 && (
                <li>
                  <span className="text-muted">Graduation year:</span>{" "}
                  <strong>{company.eligibility.graduationYears.join(", ")}</strong>
                </li>
              )}
            </ul>
          </div>

          {company.openPositions > 0 && (
            <div className="card-cp p-4">
              <h6 className="fw-semibold mb-2">
                <i className="bi bi-person-workspace me-2 text-accent"></i>
                Open positions
              </h6>
              <p className="mb-0 fs-5 fw-bold">{company.openPositions}</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default CompanyDetails;
