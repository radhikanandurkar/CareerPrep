import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import ProblemCard from "../../components/coding/ProblemCard.jsx";
import ProblemFilterPanel from "../../components/coding/ProblemFilterPanel.jsx";
import { getCodingProblems, getCodingFilterOptions, getSolvedProblems } from "../../services/codingService.js";
import { useAuth } from "../../context/AuthContext.jsx";

// Problems now come from the Coding backend (GET /api/coding). The backend
// already applies search, category/difficulty filters, sorting and
// pagination — this page just forwards the current UI state as query params
// and renders whatever comes back, matching the loading/error/empty pattern
// used by CompanyList.jsx.

const DEFAULT_FILTERS = {
  category: [],
  difficulty: [],
};

const SORT_OPTIONS = [
  { value: "title_asc", label: "Title (A–Z)" },
  { value: "title_desc", label: "Title (Z–A)" },
  { value: "difficulty_asc", label: "Difficulty: Easy first" },
  { value: "difficulty_desc", label: "Difficulty: Hard first" },
  { value: "acceptance_desc", label: "Acceptance: High to low" },
];

const PAGE_SIZE = 9;

// Backend documents use Mongo's _id / slug; the existing UI (ProblemCard,
// details route) was built around a plain `id` field, so normalize once here
// rather than touching those components.
const normalizeProblem = (p) => ({ ...p, id: p.slug || p._id });

const CodingHome = () => {
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [sortBy, setSortBy] = useState("title_asc");
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [problems, setProblems] = useState([]);
  const [meta, setMeta] = useState({ total: 0, pages: 1 });
  const [filterOptions, setFilterOptions] = useState({ categories: [], difficulties: [] });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Logged-in student's solved-problem progress — separate fetch, own loading
  // state, so it never blocks or errors the main problem list above.
  const [progress, setProgress] = useState(null);
  const [progressLoading, setProgressLoading] = useState(false);

  // Debounce free-text search input
  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  // Reset to page 1 whenever the query changes
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, filters, sortBy]);

  // Load filter option lists once
  useEffect(() => {
    getCodingFilterOptions()
      .then(setFilterOptions)
      .catch(() => {});
  }, []);

  // Load the logged-in student's solved-problem progress once per visit
  useEffect(() => {
    if (!user) {
      setProgress(null);
      return;
    }
    let cancelled = false;
    setProgressLoading(true);

    getSolvedProblems()
      .then((data) => {
        if (!cancelled) setProgress(data);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setProgressLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    getCodingProblems({
      search: debouncedSearch,
      category: filters.category.join(","),
      difficulty: filters.difficulty.join(","),
      sortBy,
      page,
      limit: PAGE_SIZE,
    })
      .then((data) => {
        if (cancelled) return;
        setProblems((data.problems || []).map(normalizeProblem));
        setMeta({ total: data.total, pages: data.pages });
      })
      .catch(() => {
        if (!cancelled) setError("Couldn't load coding problems right now. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, filters, sortBy, page]);

  const activeFilterCount = useMemo(
    () => filters.category.length + filters.difficulty.length,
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
          <i className="bi bi-code-slash"></i>
        </div>
        <div>
          <span className="eyebrow">Coding</span>
          <h2 className="font-display fw-bold mb-1">Coding practice</h2>
          <p className="text-muted mb-0" style={{ maxWidth: "60ch" }}>
            Work through DSA problems modeled on real placement rounds — filter by difficulty and topic to build a
            focused practice set.
          </p>
        </div>
      </motion.div>

      {/* Your progress — logged-in students only */}
      {user && !progressLoading && progress && (
        <div className="card-cp p-4 mb-4">
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-2">
            <h6 className="fw-semibold mb-0">
              <i className="bi bi-flag me-2 text-accent"></i>
              Your progress
            </h6>
            <div className="d-flex flex-wrap gap-3 small text-muted">
              <span>
                <strong className="text-body">{progress.solved}</strong> solved
              </span>
              <span>
                <strong className="text-body">{progress.remaining}</strong> remaining
              </span>
              <span>
                <strong className="text-body">{progress.total}</strong> total
              </span>
              <span>
                <strong className="text-body">{progress.percentage}%</strong> complete
              </span>
            </div>
          </div>
          <div className="progress" style={{ height: 8 }}>
            <div
              className="progress-bar bg-success"
              role="progressbar"
              style={{ width: `${progress.percentage}%` }}
              aria-valuenow={progress.percentage}
              aria-valuemin={0}
              aria-valuemax={100}
            ></div>
          </div>
        </div>
      )}

      {/* Search + sort bar */}
      <div className="company-toolbar mb-4">
        <div className="search-input-wrap flex-grow-1">
          <i className="bi bi-search"></i>
          <input
            type="text"
            className="form-control"
            placeholder="Search by problem title or tag..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <button
          type="button"
          className="btn btn-outline-secondary d-lg-none position-relative"
          data-bs-toggle="offcanvas"
          data-bs-target="#codingFilterOffcanvas"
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
            <ProblemFilterPanel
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
          id="codingFilterOffcanvas"
          aria-labelledby="codingFilterOffcanvasLabel"
        >
          <div className="offcanvas-header">
            <h5 className="offcanvas-title" id="codingFilterOffcanvasLabel">
              Filters
            </h5>
            <button type="button" className="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
          </div>
          <div className="offcanvas-body">
            {mobileFiltersOpen && (
              <ProblemFilterPanel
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
              {meta.total} {meta.total === 1 ? "problem" : "problems"} found
            </p>
          )}

          {loading && (
            <div className="row g-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <div className="col-md-6 col-xl-4" key={i}>
                  <div className="card-cp problem-card-skeleton" />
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

          {!loading && !error && problems.length === 0 && (
            <div className="card-cp p-5 text-center">
              <i className="bi bi-code-slash display-6 text-accent mb-3 d-block"></i>
              <h6 className="fw-semibold mb-1">No problems match your filters</h6>
              <p className="text-muted mb-3">Try widening your search or clearing a few filters.</p>
              {activeFilterCount > 0 && (
                <button className="btn btn-primary btn-sm mx-auto" onClick={clearFilters}>
                  Clear filters
                </button>
              )}
            </div>
          )}

          {!loading && !error && problems.length > 0 && (
            <>
              <div className="row g-4">
                {problems.map((problem, i) => (
                  <div className="col-md-6 col-xl-4" key={problem._id}>
                    <ProblemCard problem={problem} index={i} />
                  </div>
                ))}
              </div>

              {meta.pages > 1 && (
                <nav className="d-flex justify-content-center align-items-center gap-2 mt-5" aria-label="Problem pagination">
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

export default CodingHome;
