import { useEffect, useState } from "react";
import { adminGetCompanies, adminDeleteCompany } from "../../../services/adminService.js";
import { COMPANY_STATUSES, DIFFICULTIES } from "../../../utils/adminFormat.js";
import AdminLoading from "../AdminLoading.jsx";
import EmptyState from "../EmptyState.jsx";
import Notification from "../Notification.jsx";
import Pagination from "../Pagination.jsx";
import ConfirmDeleteModal from "../ConfirmDeleteModal.jsx";
import CompanyForm from "../forms/CompanyForm.jsx";

const CompaniesPanel = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  const [formTarget, setFormTarget] = useState(null); // null (closed) | "new" | company object
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const hasFilters = Boolean(search || status || difficulty);

  // Debounce free-text search into the value actually sent to the API
  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput), 350);
    return () => clearTimeout(t);
  }, [searchInput]);

  // Any filter change starts back at page 1
  useEffect(() => {
    setPage(1);
  }, [search, status, difficulty]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    adminGetCompanies({ search, status, difficulty, page, limit: 10 })
      .then((data) => {
        if (!active) return;
        setItems(data.companies || []);
        setPages(data.pages || 1);
        setTotal(data.total || 0);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || "Couldn't load companies.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, status, difficulty, page, refreshKey]);

  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  const handleSaved = (saved, isNew) => {
    setFormTarget(null);
    setNotice({ type: "success", message: isNew ? "Company created." : "Company updated." });
    setRefreshKey((k) => k + 1);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await adminDeleteCompany(deleteTarget._id);
      setNotice({ type: "success", message: "Company deleted." });
      setDeleteTarget(null);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setNotice({ type: "error", message: err.response?.data?.message || "Couldn't delete this company." });
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <Notification notice={notice} />

      <div className="admin-toolbar">
        <div className="admin-toolbar-filters">
          <div className="search-input-wrap">
            <i className="bi bi-search"></i>
            <input
              type="text"
              className="form-control"
              placeholder="Search companies..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
          <select className="form-select" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {COMPANY_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
          <select className="form-select" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
            <option value="">All difficulties</option>
            {DIFFICULTIES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
        <button type="button" className="btn btn-accent btn-sm flex-shrink-0" onClick={() => setFormTarget("new")}>
          <i className="bi bi-plus-lg me-1"></i>
          Add company
        </button>
      </div>

      {error && (
        <div className="alert alert-danger py-2 d-flex align-items-center gap-2 mb-3" role="alert">
          <i className="bi bi-exclamation-circle"></i>
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <AdminLoading label="Loading companies..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon="bi-building"
          title={hasFilters ? "No companies match your filters" : "No companies yet"}
          description={hasFilters ? "Try a different search or clear the filters." : "Add your first company to get started."}
          actionLabel={!hasFilters ? "Add company" : undefined}
          onAction={!hasFilters ? () => setFormTarget("new") : undefined}
        />
      ) : (
        <>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Industry</th>
                  <th>Location</th>
                  <th>Package</th>
                  <th>Difficulty</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((company) => (
                  <tr key={company._id}>
                    <td>
                      <div className="admin-table-title">{company.name}</div>
                      <div className="admin-table-sub">{company.minimumCGPA}+ CGPA</div>
                    </td>
                    <td>{company.industry}</td>
                    <td>{company.location}</td>
                    <td>
                      {company.package?.min}-{company.package?.max} {company.package?.currency}
                    </td>
                    <td>
                      <span className={`chip chip-${company.difficulty?.toLowerCase()}`}>{company.difficulty}</span>
                    </td>
                    <td>
                      <span className={`chip chip-${company.status?.toLowerCase()}`}>{company.status}</span>
                    </td>
                    <td>
                      <div className="admin-table-actions">
                        <button type="button" className="icon-btn" aria-label="Edit" onClick={() => setFormTarget(company)}>
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button type="button" className="icon-btn danger" aria-label="Delete" onClick={() => setDeleteTarget(company)}>
                          <i className="bi bi-trash3"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pages={pages} total={total} onChange={setPage} />
        </>
      )}

      {formTarget && (
        <CompanyForm item={formTarget === "new" ? null : formTarget} onClose={() => setFormTarget(null)} onSaved={handleSaved} />
      )}

      {deleteTarget && (
        <ConfirmDeleteModal
          itemLabel={deleteTarget.name}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
          deleting={deleting}
        />
      )}
    </div>
  );
};

export default CompaniesPanel;
