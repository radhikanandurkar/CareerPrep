export const navItems = [
  { label: "Dashboard", path: "/dashboard", icon: "bi-grid-1x2-fill" },
  { label: "Companies", path: "/companies", icon: "bi-building" },
  { label: "Aptitude", path: "/aptitude", icon: "bi-calculator-fill" },
  { label: "Coding", path: "/coding", icon: "bi-code-slash" },
  { label: "Mock Interview", path: "/mock-interview", icon: "bi-camera-video-fill" },
  { label: "Resume", path: "/resume", icon: "bi-file-earmark-person-fill" },
  { label: "Progress", path: "/progress", icon: "bi-graph-up-arrow" },
  { label: "Profile", path: "/profile", icon: "bi-person-circle" },
  // Only rendered for admin accounts — see Sidebar.jsx / MobileNavDrawer.jsx
  { label: "Admin", path: "/admin", icon: "bi-shield-lock-fill", adminOnly: true },
];
