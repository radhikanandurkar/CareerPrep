import AdminModal from "./AdminModal.jsx";

const ConfirmDeleteModal = ({ itemLabel, onCancel, onConfirm, deleting }) => (
  <AdminModal
    title="Delete confirmation"
    size="sm"
    onClose={onCancel}
    footer={
      <>
        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onCancel} disabled={deleting}>
          Cancel
        </button>
        <button type="button" className="btn btn-sm" style={{ background: "var(--cp-danger)", color: "var(--cp-text-on-accent)" }} onClick={onConfirm} disabled={deleting}>
          {deleting ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              Deleting...
            </>
          ) : (
            <>
              <i className="bi bi-trash3-fill me-1"></i>
              Delete
            </>
          )}
        </button>
      </>
    }
  >
    <div className="d-flex gap-3 align-items-start">
      <span className="admin-status-pill admin-status-pill--inactive" style={{ background: "var(--cp-danger-tint)", color: "var(--cp-danger)" }}>
        <i className="bi bi-exclamation-triangle-fill"></i>
      </span>
      <p className="mb-0 text-secondary">
        Are you sure you want to delete <strong>{itemLabel}</strong>? This action cannot be undone.
      </p>
    </div>
  </AdminModal>
);

export default ConfirmDeleteModal;
