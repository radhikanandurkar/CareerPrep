import { motion } from "framer-motion";
import { useTheme } from "../../context/ThemeContext.jsx";

const ThemeToggle = ({ className = "" }) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      className={`theme-toggle ${className}`}
      onClick={toggleTheme}
      aria-pressed={isDark}
      aria-label={`Switch to ${isDark ? "light" : "dark"} mode`}
    >
      <motion.span
        className="theme-toggle-knob"
        animate={{ x: isDark ? 22 : 0 }}
        transition={{ type: "spring", stiffness: 480, damping: 32 }}
      >
        <i className={`bi ${isDark ? "bi-moon-stars-fill" : "bi-sun-fill"}`}></i>
      </motion.span>
    </button>
  );
};

export default ThemeToggle;
