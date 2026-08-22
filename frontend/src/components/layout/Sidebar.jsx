import { NavLink, Link } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../../context/AuthContext.jsx";
import { navItems } from "./navItems.js";

const Sidebar = () => {
  const { user } = useAuth();
  const visibleItems = navItems.filter((item) => !item.adminOnly || user?.role === "admin");

  return (
    <aside className="app-sidebar d-none d-lg-flex flex-column">
      <Link to="/dashboard" className="sidebar-brand">
        <i className="bi bi-mortarboard-fill"></i>
        <span>CareerPrep</span>
      </Link>

      <nav className="sidebar-nav">
        {visibleItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `sidebar-link${isActive ? " active" : ""}`}
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="sidebar-active-pill"
                    className="sidebar-active-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 32 }}
                  />
                )}
                <i className={`bi ${item.icon}`}></i>
                <span>{item.label}</span>
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <span className="muted small">CareerPrep &middot; Foundation</span>
      </div>
    </aside>
  );
};

export default Sidebar;
