import { motion } from "framer-motion";

// size: "md" (default) | "sm"
const AdminModal = ({ title, onClose, children, footer, size = "md" }) => (
  <div className="admin-modal-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
      className={`admin-modal ${size === "sm" ? "admin-modal-sm" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="admin-modal-header">
        <h5 className="font-display fw-bold mb-0">{title}</h5>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close">
          <i className="bi bi-x-lg"></i>
        </button>
      </div>
      <div className="admin-modal-body">{children}</div>
      {footer && <div className="admin-modal-footer">{footer}</div>}
    </motion.div>
  </div>
);

export default AdminModal;
