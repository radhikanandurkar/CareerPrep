import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "../../context/AuthContext.jsx";
import ThemeToggle from "./ThemeToggle.jsx";
import { navItems } from "./navItems.js";

const notifications = [
  {
    id: 1,
    icon: "bi-calendar-event",
    title: "TCS drive opens tomorrow",
    time: "2h ago",
  },
  {
    id: 2,
    icon: "bi-check-circle",
    title: "Mock interview feedback is ready",
    time: "5h ago",
  },
  {
    id: 3,
    icon: "bi-exclamation-circle",
    title: "Resume review still pending",
    time: "1d ago",
  },
];

const dropdownMotion = {
  initial: { opacity: 0, y: -8, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -8, scale: 0.98 },
  transition: { duration: 0.16, ease: [0.4, 0, 0.2, 1] },
};

const Topbar = ({ onOpenMobileNav }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const notifRef = useRef(null);
  const profileRef = useRef(null);

  const current = navItems.find((item) => location.pathname.startsWith(item.path));

  useEffect(() => {
    const handleClick = (e) => {
      if (notifRef.current && !notifRef.current.contains(e.target)) setNotifOpen(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : "U";

  return (
    <header className="app-topbar">
      <div className="d-flex align-items-center gap-3">
        <button
          type="button"
          className="icon-btn d-lg-none"
          onClick={onOpenMobileNav}
          aria-label="Open navigation"
        >
          <i className="bi bi-list"></i>
        </button>
        <div>
          <span className="eyebrow d-block">{current?.label || "CareerPrep"}</span>
          <h6 className="app-topbar-title d-none d-lg-block mb-0">
            {current?.label || "Overview"}
          </h6>
        </div>
      </div>

      <div className="d-flex align-items-center gap-2">
        <ThemeToggle />

        <div className="dropdown-wrap" ref={notifRef}>
          <button
            type="button"
            className="icon-btn"
            onClick={() => {
              setNotifOpen((o) => !o);
              setProfileOpen(false);
            }}
            aria-label="Notifications"
            aria-expanded={notifOpen}
          >
            <i className="bi bi-bell"></i>
            <span className="icon-btn-dot"></span>
          </button>
          <AnimatePresence>
            {notifOpen && (
              <motion.div className="dropdown-panel notif-panel" {...dropdownMotion}>
                <div className="dropdown-header">
                  <span>Notifications</span>
                  <span className="badge-count">{notifications.length}</span>
                </div>
                <div className="notif-list">
                  {notifications.map((n) => (
                    <div className="notif-item" key={n.id}>
                      <i className={`bi ${n.icon}`}></i>
                      <div>
                        <p className="mb-0">{n.title}</p>
                        <span className="muted">{n.time}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="dropdown-wrap" ref={profileRef}>
          <button
            type="button"
            className="profile-trigger"
            onClick={() => {
              setProfileOpen((o) => !o);
              setNotifOpen(false);
            }}
            aria-expanded={profileOpen}
          >
            <span className="avatar">{initials}</span>
            <span className="d-none d-md-inline">{user?.name?.split(" ")[0] || "Account"}</span>
            <i className="bi bi-chevron-down small"></i>
          </button>
          <AnimatePresence>
            {profileOpen && (
              <motion.div className="dropdown-panel profile-panel" {...dropdownMotion}>
                <div className="dropdown-header d-block">
                  <span className="fw-semibold d-block">{user?.name}</span>
                  <span className="muted small">{user?.email}</span>
                </div>
                <Link to="/profile" className="dropdown-item" onClick={() => setProfileOpen(false)}>
                  <i className="bi bi-person"></i> View profile
                </Link>
                <Link
                  to="/dashboard"
                  className="dropdown-item"
                  onClick={() => setProfileOpen(false)}
                >
                  <i className="bi bi-grid-1x2"></i> Dashboard
                </Link>
                <button type="button" className="dropdown-item danger" onClick={handleLogout}>
                  <i className="bi bi-box-arrow-right"></i> Log out
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
