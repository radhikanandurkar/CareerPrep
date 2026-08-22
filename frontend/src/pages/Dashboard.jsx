import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext.jsx";
import { getMyProgress } from "../services/progressService.js";
import { getGreetingWord } from "../utils/dateFormat.js";

import StatCard from "../components/dashboard/StatCard.jsx";
import ReadinessGauge from "../components/dashboard/ReadinessGauge.jsx";
import AptitudeBreakdownChart from "../components/dashboard/AptitudeBreakdownChart.jsx";
import CodingBreakdownChart from "../components/dashboard/CodingBreakdownChart.jsx";
import WeeklyActivityChart from "../components/dashboard/WeeklyActivityChart.jsx";
import RecentActivity from "../components/dashboard/RecentActivity.jsx";
import RecommendedPractice from "../components/dashboard/RecommendedPractice.jsx";
import DashboardSkeleton from "../components/dashboard/DashboardSkeleton.jsx";

const Dashboard = () => {
  const { user } = useAuth();
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    getMyProgress()
      .then((data) => {
        if (!cancelled) setProgress(data);
      })
      .catch(() => {
        if (!cancelled) setError("Couldn't load your dashboard right now. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const firstName = user?.name?.split(" ")[0] || "there";

  return (
    <section className="py-5 dashboard-page">
      <div className="container py-3">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="d-flex align-items-start gap-3 mb-4"
        >
          <div className="dashboard-greeting-icon">
            <i className="bi bi-person-workspace"></i>
          </div>
          <div>
            <span className="eyebrow">Dashboard</span>
            <h2 className="font-display fw-bold mb-1">
              {getGreetingWord()}, {firstName}
            </h2>
            <p className="text-muted mb-0">
              {user?.collegeName ? `${user.collegeName} · ` : ""}
              {user?.branch || "Track your placement prep and pick up where you left off."}
            </p>
          </div>
        </motion.div>

        {loading && <DashboardSkeleton />}

        {!loading && error && (
          <div className="card-cp p-4 text-center">
            <i className="bi bi-exclamation-circle fs-3 text-accent mb-2 d-block"></i>
            <p className="mb-0 text-muted">{error}</p>
          </div>
        )}

        {!loading && !error && progress && (
          <>
            {/* Hero: readiness gauge + quick summary */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, delay: 0.05 }}
              className="row g-4 mb-4"
            >
              <div className="col-lg-4">
                <div className="card-cp readiness-hero p-4 h-100 d-flex flex-column align-items-center justify-content-center text-center">
                  <span className="eyebrow mb-2">Placement Readiness</span>
                  <ReadinessGauge value={progress.placementReadiness} />
                  <p className="text-muted small mb-0 mt-2">
                    Blended from aptitude, coding, interviews &amp; resume
                  </p>
                </div>
              </div>

              <div className="col-lg-8">
                <div className="card-cp p-4 h-100">
                  <span className="eyebrow d-block mb-2">Snapshot</span>
                  <div className="readiness-mini-stat">
                    <i className="bi bi-calculator-fill"></i>
                    <span className="label">Aptitude score</span>
                    <span className="value">{progress.aptitude.score}%</span>
                  </div>
                  <div className="readiness-mini-stat">
                    <i className="bi bi-code-slash"></i>
                    <span className="label">Coding problems solved</span>
                    <span className="value">
                      {progress.coding.solved}/{progress.coding.totalProblems}
                    </span>
                  </div>
                  <div className="readiness-mini-stat">
                    <i className="bi bi-camera-video-fill"></i>
                    <span className="label">Mock interviews completed</span>
                    <span className="value">{progress.mockInterviews.count}</span>
                  </div>
                  <div className="readiness-mini-stat">
                    <i className="bi bi-file-earmark-person-fill"></i>
                    <span className="label">Resume score</span>
                    <span className="value">{progress.resume.score}%</span>
                  </div>
                  <div className="readiness-mini-stat">
                    <i className="bi bi-fire"></i>
                    <span className="label">Practice streak</span>
                    <span className="value">{progress.streak.current} days</span>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Stat cards */}
            <div className="row g-4 mb-4">
              <div className="col-sm-6 col-lg-4">
                <StatCard
                  icon="bi-calculator-fill"
                  label="Aptitude Score"
                  value={progress.aptitude.score}
                  suffix="%"
                  helper={`${progress.aptitude.testsTaken} tests taken`}
                  accent="sage"
                  index={0}
                />
              </div>
              <div className="col-sm-6 col-lg-4">
                <StatCard
                  icon="bi-code-slash"
                  label="Coding Progress"
                  value={progress.coding.solved}
                  suffix={`/ ${progress.coding.totalProblems}`}
                  helper={`${progress.coding.percent}% complete`}
                  accent="info"
                  index={1}
                />
              </div>
              <div className="col-sm-6 col-lg-4">
                <StatCard
                  icon="bi-camera-video-fill"
                  label="Mock Interviews"
                  value={progress.mockInterviews.count}
                  helper={
                    progress.mockInterviews.count
                      ? `Avg score ${progress.mockInterviews.averageScore}%`
                      : "None logged yet"
                  }
                  accent="amber"
                  index={2}
                />
              </div>
              <div className="col-sm-6 col-lg-4">
                <StatCard
                  icon="bi-file-earmark-person-fill"
                  label="Resume Score"
                  value={progress.resume.score}
                  suffix="%"
                  helper={`ATS score ${progress.resume.atsScore}%`}
                  accent="sage"
                  index={3}
                />
              </div>
              <div className="col-sm-6 col-lg-4">
                <StatCard
                  icon="bi-fire"
                  label="Practice Streak"
                  value={progress.streak.current}
                  suffix="days"
                  helper={`Longest: ${progress.streak.longest} days`}
                  accent="amber"
                  index={4}
                />
              </div>
              <div className="col-sm-6 col-lg-4">
                <StatCard
                  icon="bi-graph-up-arrow"
                  label="Placement Readiness"
                  value={progress.placementReadiness}
                  suffix="%"
                  helper="Across all prep tracks"
                  accent="sage"
                  index={5}
                />
              </div>
            </div>

            {/* Charts */}
            <div className="row g-4 mb-4">
              <div className="col-lg-6">
                <div className="card-cp p-4 h-100">
                  <h6 className="chart-card-title mb-3">Aptitude breakdown</h6>
                  <AptitudeBreakdownChart
                    quant={progress.aptitude.quant}
                    logical={progress.aptitude.logical}
                    verbal={progress.aptitude.verbal}
                    dataInterpretation={progress.aptitude.dataInterpretation}
                  />
                </div>
              </div>
              <div className="col-lg-6">
                <div className="card-cp p-4 h-100">
                  <h6 className="chart-card-title mb-3">Coding problems by difficulty</h6>
                  <CodingBreakdownChart
                    easySolved={progress.coding.easySolved}
                    mediumSolved={progress.coding.mediumSolved}
                    hardSolved={progress.coding.hardSolved}
                    totalProblems={progress.coding.totalProblems}
                  />
                </div>
              </div>
            </div>

            <div className="row g-4 mb-4">
              <div className="col-12">
                <div className="card-cp p-4">
                  <h6 className="chart-card-title mb-3">Practice activity — last 7 days</h6>
                  <WeeklyActivityChart weeklyActivity={progress.weeklyActivity} />
                </div>
              </div>
            </div>

            {/* Recent activity + recommendations */}
            <div className="row g-4">
              <div className="col-lg-7">
                <div className="card-cp p-4 h-100">
                  <h6 className="chart-card-title mb-3">Recent activity</h6>
                  <RecentActivity items={progress.recentActivity} />
                </div>
              </div>
              <div className="col-lg-5">
                <div className="card-cp p-4 h-100">
                  <h6 className="chart-card-title mb-3">Recommended practice</h6>
                  <RecommendedPractice items={progress.recommendedPractice} />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default Dashboard;
