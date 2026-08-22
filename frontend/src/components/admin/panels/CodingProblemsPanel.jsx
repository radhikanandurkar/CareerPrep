import { useEffect, useState } from "react";
import { adminGetCodingProblems, adminDeleteCodingProblem } from "../../../services/adminService.js";
import { CODING_CATEGORIES, DIFFICULTIES } from "../../../utils/adminFormat.js";
import AdminLoading from "../AdminLoading.jsx";
import EmptyState from "../EmptyState.jsx";
import Notification from "../Notification.jsx";
import Pagination from "../Pagination.jsx";
import ConfirmDeleteModal from "../ConfirmDeleteModal.jsx";
import CodingProblemForm from "../forms/CodingProblemForm.jsx";

const CodingProblemsPanel = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  const [formTarget, setFormTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const hasFilters = Boolean(search || category || difficulty);

  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput), 350);
    return () => clearTimeout(t);
  }, [searchInput]);

  useEffect(() => {
    setPage(1);
  }, [search, category, difficulty]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    adminGetCodingProblems({ search, category, difficulty, page, limit: 10 })
      .then((data) => {
        if (!active) return;
        setItems(data.problems || []);
        setPages(data.pages || 1);
        setTotal(data.total || 0);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || "Couldn't load coding problems.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, category, difficulty, page, refreshKey]);

  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  const handleSaved = (saved, isNew) => {
    setFormTarget(null);
    setNotice({ type: "success", message: isNew ? "Problem created." : "Problem updated." });
    setRefreshKey((k) => k + 1);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await adminDeleteCodingProblem(deleteTarget._id);
      setNotice({ type: "success", message: "Problem deleted." });
      setDeleteTarget(null);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setNotice({ type: "error", message: err.response?.data?.message || "Couldn't delete this problem." });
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
              placeholder="Search problems..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
          <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {CODING_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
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
          Add problem
        </button>
      </div>

      {error && (
        <div className="alert alert-danger py-2 d-flex align-items-center gap-2 mb-3" role="alert">
          <i className="bi bi-exclamation-circle"></i>
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <AdminLoading label="Loading coding problems..." />
      ) : items.length === 0 ? (
        <EmptyState
          icon="bi-code-slash"
          title={hasFilters ? "No problems match your filters" : "No coding problems yet"}
          description={hasFilters ? "Try a different search or clear the filters." : "Add your first problem to get started."}
          actionLabel={!hasFilters ? "Add problem" : undefined}
          onAction={!hasFilters ? () => setFormTarget("new") : undefined}
        />
      ) : (
        <>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Difficulty</th>
                  <th>Est. time</th>
                  <th>Acceptance</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {items.map((problem) => (
                  <tr key={problem._id}>
                    <td>
                      <div className="admin-table-title">{problem.title}</div>
                      <div className="admin-table-sub admin-table-clamp">{problem.description}</div>
                    </td>
                    <td>{problem.category}</td>
                    <td>
                      <span className={`chip chip-${problem.difficulty?.toLowerCase()}`}>{problem.difficulty}</span>
                    </td>
                    <td>{problem.estimatedMinutes} min</td>
                    <td>{problem.acceptanceRate}%</td>
                    <td>
                      <div className="admin-table-actions">
                        <button type="button" className="icon-btn" aria-label="Edit" onClick={() => setFormTarget(problem)}>
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button type="button" className="icon-btn danger" aria-label="Delete" onClick={() => setDeleteTarget(problem)}>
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
        <CodingProblemForm item={formTarget === "new" ? null : formTarget} onClose={() => setFormTarget(null)} onSaved={handleSaved} />
      )}

      {deleteTarget && (
        <ConfirmDeleteModal
          itemLabel={deleteTarget.title}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
          deleting={deleting}
        />
      )}
    </div>
  );
};

export default CodingProblemsPanel;
