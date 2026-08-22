import { AnimatePresence, motion } from "framer-motion";
import { NavLink } from "react-router-dom";
import { useAuth } from "../../context/AuthContext.jsx";
import { navItems } from "./navItems.js";

const MobileNavDrawer = ({ open, onClose }) => {
  const { user, logout } = useAuth();
  const visibleItems = navItems.filter((item) => !item.adminOnly || user?.role === "admin");

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "U";

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="mobile-nav-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={onClose}
          />
          <motion.aside
            className="mobile-nav-drawer"
            initial={{ x: "-100%" }}
            animate={{ x: 0 }}
            exit={{ x: "-100%" }}
            transition={{ type: "spring", stiffness: 340, damping: 34 }}
          >
            <div className="d-flex align-items-center justify-content-between mb-4">
              <div className="sidebar-brand mb-0">
                <i className="bi bi-mortarboard-fill"></i>
                <span>CareerPrep</span>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={onClose}
                aria-label="Close navigation"
              >
                <i className="bi bi-x-lg"></i>
              </button>
            </div>

            <div className="d-flex align-items-center gap-2 mb-3 pb-3 mobile-nav-user">
              <span className="avatar">{initials}</span>
              <div>
                <p className="mb-0 fw-semibold">{user?.name}</p>
                <span className="muted small">{user?.collegeName || "CareerPrep member"}</span>
              </div>
            </div>

            <nav className="d-flex flex-column gap-1">
              {visibleItems.map((item) => (
                <NavLink
                  key={item.path}
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}
                >
                  <i className={`bi ${item.icon}`}></i>
                  <span>{item.label}</span>
                </NavLink>
              ))}
            </nav>

            <button type="button" className="dropdown-item danger mt-4" onClick={logout}>
              <i className="bi bi-box-arrow-right"></i> Log out
            </button>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default MobileNavDrawer;
