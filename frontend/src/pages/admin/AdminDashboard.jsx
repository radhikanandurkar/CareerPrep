import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { getAdminStats } from "../../services/adminService.js";
import StatCard from "../../components/dashboard/StatCard.jsx";
import AdminLoading from "../../components/admin/AdminLoading.jsx";
import CompaniesPanel from "../../components/admin/panels/CompaniesPanel.jsx";
import AptitudeQuestionsPanel from "../../components/admin/panels/AptitudeQuestionsPanel.jsx";
import CodingProblemsPanel from "../../components/admin/panels/CodingProblemsPanel.jsx";
import InterviewQuestionsPanel from "../../components/admin/panels/InterviewQuestionsPanel.jsx";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, delay },
});

const TABS = [
  { key: "companies", label: "Companies", icon: "bi-building", Component: CompaniesPanel },
  { key: "aptitude", label: "Aptitude Questions", icon: "bi-calculator-fill", Component: AptitudeQuestionsPanel },
  { key: "coding", label: "Coding Problems", icon: "bi-code-slash", Component: CodingProblemsPanel },
  { key: "interview", label: "Interview Questions", icon: "bi-camera-video-fill", Component: InterviewQuestionsPanel },
];

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);
  const [statsError, setStatsError] = useState("");
  const [activeTab, setActiveTab] = useState(TABS[0].key);

  useEffect(() => {
    let active = true;
    setStatsLoading(true);
    setStatsError("");
    getAdminStats()
      .then((data) => {
        if (active) setStats(data);
      })
      .catch((err) => {
        if (active) setStatsError(err.response?.data?.message || "Couldn't load platform statistics.");
      })
      .finally(() => {
        if (active) setStatsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const ActivePanel = TABS.find((t) => t.key === activeTab)?.Component || CompaniesPanel;

  return (
    <section>
      <motion.div {...fadeUp()} className="d-flex align-items-start gap-3 mb-4">
        <div className="dashboard-greeting-icon">
          <i className="bi bi-shield-lock-fill"></i>
        </div>
        <div>
          <span className="eyebrow">Admin</span>
          <h2 className="font-display fw-bold mb-1">Admin Dashboard</h2>
          <p className="text-muted mb-0">Manage companies, question banks and platform content.</p>
        </div>
      </motion.div>

      {/* ---------------- Overview ---------------- */}
      {statsError && (
        <div className="alert alert-danger py-2 d-flex align-items-center gap-2 mb-4" role="alert">
          <i className="bi bi-exclamation-circle"></i>
          <span>{statsError}</span>
        </div>
      )}

      {statsLoading ? (
        <div className="card-cp p-4 mb-4">
          <AdminLoading label="Loading overview..." />
        </div>
      ) : stats ? (
        <div className="row g-3 mb-4">
          <div className="col-6 col-lg-3">
            <StatCard
              icon="bi-people-fill"
              label="Total Students"
              value={stats.users?.totalStudents ?? 0}
              helper={`${stats.users?.newSignupsLast7Days ?? 0} new this week`}
              accent="sage"
              index={0}
            />
          </div>
          <div className="col-6 col-lg-3">
            <StatCard
              icon="bi-building"
              label="Total Companies"
              value={stats.companies?.total ?? 0}
              helper={`${stats.companies?.ongoing ?? 0} ongoing drives`}
              accent="amber"
              index={1}
            />
          </div>
          <div className="col-6 col-lg-3">
            <StatCard
              icon="bi-calculator-fill"
              label="Aptitude Questions"
              value={stats.aptitude?.totalQuestions ?? 0}
              helper={`${stats.aptitude?.totalAttempts ?? 0} tests taken`}
              accent="info"
              index={2}
            />
          </div>
          <div className="col-6 col-lg-3">
            <StatCard
              icon="bi-code-slash"
              label="Coding Problems"
              value={stats.coding?.totalProblems ?? 0}
              helper={`${stats.coding?.uniqueSolvers ?? 0} unique solvers`}
              accent="sage"
              index={3}
            />
          </div>
          <div className="col-6 col-lg-3">
            <StatCard
              icon="bi-camera-video-fill"
              label="Interview Questions"
              value={stats.interview?.totalQuestions ?? 0}
              helper={`${stats.interview?.totalResultsLogged ?? 0} mock interviews logged`}
              accent="amber"
              index={4}
            />
          </div>
          <div className="col-6 col-lg-3">
            <StatCard
              icon="bi-file-earmark-person-fill"
              label="Resumes Created"
              value={stats.resumes?.totalCreated ?? 0}
              accent="info"
              index={5}
            />
          </div>
        </div>
      ) : null}

      {/* ---------------- Management sections ---------------- */}
      <motion.div {...fadeUp(0.1)} className="card-cp p-4">
        <div className="admin-tabs">
          {TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              className={`admin-tab ${activeTab === tab.key ? "active" : ""}`}
              onClick={() => setActiveTab(tab.key)}
            >
              <i className={`bi ${tab.icon}`}></i>
              {tab.label}
            </button>
          ))}
        </div>

        <ActivePanel />
      </motion.div>
    </section>
  );
};

export default AdminDashboard;
