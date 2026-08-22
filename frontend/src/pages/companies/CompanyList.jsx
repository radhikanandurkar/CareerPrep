import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import CompanyCard from "../../components/companies/CompanyCard.jsx";
import CompanyFilterPanel from "../../components/companies/CompanyFilterPanel.jsx";
import { getCompanies, getFilterOptions } from "../../services/companyService.js";

const DEFAULT_FILTERS = {
  industry: [],
  location: [],
  difficulty: [],
  status: [],
  skills: [],
  cgpa: "",
};

const SORT_OPTIONS = [
  { value: "newest", label: "Newest drives" },
  { value: "name_asc", label: "Name (A–Z)" },
  { value: "name_desc", label: "Name (Z–A)" },
  { value: "package_desc", label: "Package: High to low" },
  { value: "package_asc", label: "Package: Low to high" },
  { value: "cgpa_asc", label: "CGPA cutoff: Low to high" },
  { value: "difficulty_asc", label: "Difficulty: Easy first" },
  { value: "difficulty_desc", label: "Difficulty: Hard first" },
];

const CompanyList = () => {
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(1);

  const [companies, setCompanies] = useState([]);
  const [meta, setMeta] = useState({ total: 0, pages: 1 });
  const [filterOptions, setFilterOptions] = useState({
    industries: [],
    locations: [],
    skills: [],
    difficulties: [],
    statuses: [],
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  // Debounce free-text search input
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 400);
    return () => clearTimeout(t);
  }, [search]);

  // Reset to page 1 whenever the query changes
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, filters, sortBy]);

  // Load filter option lists once
  useEffect(() => {
    getFilterOptions()
      .then(setFilterOptions)
      .catch(() => {});
  }, []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    getCompanies({
      search: debouncedSearch,
      industry: filters.industry.join(","),
      location: filters.location.join(","),
      difficulty: filters.difficulty.join(","),
      status: filters.status.join(","),
      skills: filters.skills.join(","),
      cgpa: filters.cgpa,
      sortBy,
      page,
      limit: 9,
    })
      .then((data) => {
        if (cancelled) return;
        setCompanies(data.companies);
        setMeta({ total: data.total, pages: data.pages });
      })
      .catch(() => {
        if (!cancelled) setError("Couldn't load companies right now. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, filters, sortBy, page]);

  const activeFilterCount = useMemo(
    () =>
      filters.industry.length +
      filters.location.length +
      filters.difficulty.length +
      filters.status.length +
      filters.skills.length +
      (filters.cgpa ? 1 : 0),
    [filters]
  );

  const clearFilters = () => setFilters(DEFAULT_FILTERS);

  return (
    <div>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="d-flex align-items-start gap-3 mb-4"
      >
        <div className="dashboard-greeting-icon">
          <i className="bi bi-building"></i>
        </div>
        <div>
          <span className="eyebrow">Companies</span>
          <h2 className="font-display fw-bold mb-1">Placement drives on campus</h2>
          <p className="text-muted mb-0" style={{ maxWidth: "60ch" }}>
            Browse every company visiting your campus — filter by eligibility, package and difficulty to find your best-fit drives.
          </p>
        </div>
      </motion.div>

      {/* Search + sort bar */}
      <div className="company-toolbar mb-4">
        <div className="search-input-wrap flex-grow-1">
          <i className="bi bi-search"></i>
          <input
            type="text"
            className="form-control"
            placeholder="Search by company, skill, or industry..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button
          type="button"
          className="btn btn-outline-secondary d-lg-none position-relative"
          data-bs-toggle="offcanvas"
          data-bs-target="#companyFilterOffcanvas"
          onClick={() => setMobileFiltersOpen(true)}
        >
          <i className="bi bi-funnel me-1"></i>
          Filters
          {activeFilterCount > 0 && <span className="filter-badge">{activeFilterCount}</span>}
        </button>

        <select className="form-select sort-select" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              Sort: {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="row g-4">
        {/* Desktop sidebar */}
        <div className="col-lg-3 d-none d-lg-block">
          <div className="card-cp p-4 filter-sticky">
            <CompanyFilterPanel
              filters={filters}
              options={filterOptions}
              onChange={setFilters}
              onClear={clearFilters}
              activeCount={activeFilterCount}
            />
          </div>
        </div>

        {/* Mobile offcanvas */}
        <div
          className="offcanvas offcanvas-start d-lg-none"
          tabIndex="-1"
          id="companyFilterOffcanvas"
          aria-labelledby="companyFilterOffcanvasLabel"
        >
          <div className="offcanvas-header">
            <h5 className="offcanvas-title" id="companyFilterOffcanvasLabel">
              Filters
            </h5>
            <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
          </div>
          <div className="offcanvas-body">
            {mobileFiltersOpen && (
              <CompanyFilterPanel
                filters={filters}
                options={filterOptions}
                onChange={setFilters}
                onClear={clearFilters}
                activeCount={activeFilterCount}
              />
            )}
          </div>
        </div>

        {/* Results */}
        <div className="col-lg-9">
          {!loading && !error && (
            <p className="text-muted small mb-3">
              {meta.total} {meta.total === 1 ? "company" : "companies"} found
            </p>
          )}

          {loading && (
            <div className="row g-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div className="col-md-6 col-xl-4" key={i}>
                  <div className="card-cp company-card-skeleton" />
                </div>
              ))}
            </div>
          )}

          {!loading && error && (
            <div className="card-cp p-5 text-center">
              <i className="bi bi-exclamation-triangle display-6 text-accent mb-3 d-block"></i>
              <p className="text-muted mb-0">{error}</p>
            </div>
          )}

          {!loading && !error && companies.length === 0 && (
            <div className="card-cp p-5 text-center">
              <i className="bi bi-building-x display-6 text-accent mb-3 d-block"></i>
              <h6 className="fw-semibold mb-1">No companies match your filters</h6>
              <p className="text-muted mb-3">Try widening your search or clearing a few filters.</p>
              {activeFilterCount > 0 && (
                <button className="btn btn-primary btn-sm mx-auto" onClick={clearFilters}>
                  Clear filters
                </button>
              )}
            </div>
          )}

          {!loading && !error && companies.length > 0 && (
            <>
              <div className="row g-4">
                {companies.map((company, i) => (
                  <div className="col-md-6 col-xl-4" key={company._id}>
                    <CompanyCard company={company} index={i} />
                  </div>
                ))}
              </div>

              {meta.pages > 1 && (
                <nav className="d-flex justify-content-center align-items-center gap-2 mt-5" aria-label="Company pagination">
                  <button
                    className="btn btn-outline-secondary btn-sm"
                    disabled={page <= 1}
                    onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  >
                    <i className="bi bi-chevron-left"></i>
                  </button>
                  <span className="text-muted small">
                    Page {page} of {meta.pages}
                  </span>
                  <button
                    className="btn btn-outline-secondary btn-sm"
                    disabled={page >= meta.pages}
                    onClick={() => setPage((p) => Math.min(p + 1, meta.pages))}
                  >
                    <i className="bi bi-chevron-right"></i>
                  </button>
                </nav>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CompanyList;
