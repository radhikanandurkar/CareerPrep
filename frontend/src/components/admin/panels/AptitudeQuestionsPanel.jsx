import { useEffect, useMemo, useState } from "react";
import { adminGetAptitudeQuestions, adminDeleteAptitudeQuestion } from "../../../services/adminService.js";
import { APTITUDE_CATEGORIES, DIFFICULTIES } from "../../../utils/adminFormat.js";
import AdminLoading from "../AdminLoading.jsx";
import EmptyState from "../EmptyState.jsx";
import Notification from "../Notification.jsx";
import Pagination from "../Pagination.jsx";
import StatusPill from "../StatusPill.jsx";
import ConfirmDeleteModal from "../ConfirmDeleteModal.jsx";
import AptitudeQuestionForm from "../forms/AptitudeQuestionForm.jsx";

// The aptitude question-bank API filters by category/difficulty and pages
// server-side, but has no full-text search — so search is applied
// client-side across the currently loaded page (limit is generously sized
// below so that covers the vast majority of real question banks).
const AptitudeQuestionsPanel = () => {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState(null);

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
    setPage(1);
  }, [category, difficulty]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    adminGetAptitudeQuestions({ category, difficulty, page, limit: 50 })
      .then((data) => {
        if (!active) return;
        setItems(data.questions || []);
        setPages(data.pages || 1);
        setTotal(data.total || 0);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || "Couldn't load aptitude questions.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [category, difficulty, page, refreshKey]);

  useEffect(() => {
    if (!notice) return undefined;
    const t = setTimeout(() => setNotice(null), 4000);
    return () => clearTimeout(t);
  }, [notice]);

  const visibleItems = useMemo(() => {
    if (!search.trim()) return items;
    const q = search.trim().toLowerCase();
    return items.filter((item) => item.questionText?.toLowerCase().includes(q) || item.tags?.some((t) => t.toLowerCase().includes(q)));
  }, [items, search]);

  const handleSaved = (saved, isNew) => {
    setFormTarget(null);
    setNotice({ type: "success", message: isNew ? "Question created." : "Question updated." });
    setRefreshKey((k) => k + 1);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      await adminDeleteAptitudeQuestion(deleteTarget._id);
      setNotice({ type: "success", message: "Question deleted." });
      setDeleteTarget(null);
      setRefreshKey((k) => k + 1);
    } catch (err) {
      setNotice({ type: "error", message: err.response?.data?.message || "Couldn't delete this question." });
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
              placeholder="Search loaded questions..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select className="form-select" value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {APTITUDE_CATEGORIES.map((c) => (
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
          Add question
        </button>
      </div>

      {error && (
        <div className="alert alert-danger py-2 d-flex align-items-center gap-2 mb-3" role="alert">
          <i className="bi bi-exclamation-circle"></i>
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <AdminLoading label="Loading aptitude questions..." />
      ) : visibleItems.length === 0 ? (
        <EmptyState
          icon="bi-calculator-fill"
          title={hasFilters ? "No questions match your filters" : "No aptitude questions yet"}
          description={hasFilters ? "Try a different search or clear the filters." : "Add your first question to get started."}
          actionLabel={!hasFilters ? "Add question" : undefined}
          onAction={!hasFilters ? () => setFormTarget("new") : undefined}
        />
      ) : (
        <>
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Question</th>
                  <th>Category</th>
                  <th>Difficulty</th>
                  <th>Marks</th>
                  <th>Status</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {visibleItems.map((q) => (
                  <tr key={q._id}>
                    <td>
                      <div className="admin-table-title admin-table-clamp">{q.questionText}</div>
                    </td>
                    <td>{q.category}</td>
                    <td>
                      <span className={`chip chip-${q.difficulty?.toLowerCase()}`}>{q.difficulty}</span>
                    </td>
                    <td>{q.marks}</td>
                    <td>
                      <StatusPill active={q.isActive} />
                    </td>
                    <td>
                      <div className="admin-table-actions">
                        <button type="button" className="icon-btn" aria-label="Edit" onClick={() => setFormTarget(q)}>
                          <i className="bi bi-pencil"></i>
                        </button>
                        <button type="button" className="icon-btn danger" aria-label="Delete" onClick={() => setDeleteTarget(q)}>
                          <i className="bi bi-trash3"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!search && <Pagination page={page} pages={pages} total={total} onChange={setPage} />}
        </>
      )}

      {formTarget && (
        <AptitudeQuestionForm item={formTarget === "new" ? null : formTarget} onClose={() => setFormTarget(null)} onSaved={handleSaved} />
      )}

      {deleteTarget && (
        <ConfirmDeleteModal
          itemLabel={deleteTarget.questionText?.slice(0, 60) || "this question"}
          onCancel={() => setDeleteTarget(null)}
          onConfirm={handleDelete}
          deleting={deleting}
        />
      )}
    </div>
  );
};

export default AptitudeQuestionsPanel;
