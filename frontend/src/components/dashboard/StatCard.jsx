import { motion } from "framer-motion";

// icon: bootstrap-icons class name, accent: "sage" | "amber" | "info" | "danger"
const StatCard = ({ icon, label, value, suffix = "", helper, accent = "sage", index = 0 }) => (
  <motion.div
    initial={{ opacity: 0, y: 12 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.35, delay: index * 0.05 }}
    className="h-100"
  >
    <div className="card-cp stat-card p-4 h-100">
      <div className={`stat-card-icon stat-card-icon--${accent} mb-3`}>
        <i className={`bi ${icon}`}></i>
      </div>
      <p className="stat-card-label mb-1">{label}</p>
      <div className="d-flex align-items-baseline gap-1">
        <span className="stat-card-value font-display">{value}</span>
        {suffix ? <span className="stat-card-suffix">{suffix}</span> : null}
      </div>
      {helper ? <p className="stat-card-helper mb-0 mt-1">{helper}</p> : null}
    </div>
  </motion.div>
);

export default StatCard;
