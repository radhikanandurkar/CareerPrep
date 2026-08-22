import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { getMyProgress } from "../services/progressService.js";
import { getMyResume } from "../services/resumeService.js";
import { fromApiResume, getResumeScore } from "../utils/resumeFormat.js";
import { getAchievements } from "../utils/achievements.js";

import ReadinessGauge from "../components/dashboard/ReadinessGauge.jsx";
import StatCard from "../components/dashboard/StatCard.jsx";
import AptitudeBreakdownChart from "../components/dashboard/AptitudeBreakdownChart.jsx";
import CodingBreakdownChart from "../components/dashboard/CodingBreakdownChart.jsx";
import RecentActivity from "../components/dashboard/RecentActivity.jsx";
import DashboardSkeleton from "../components/dashboard/DashboardSkeleton.jsx";
import SkillProgressBar from "../components/progress/SkillProgressBar.jsx";
import ReadinessTrendChart from "../components/progress/ReadinessTrendChart.jsx";
import AchievementsGrid from "../components/progress/AchievementsGrid.jsx";

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.35, delay },
});

const Progress = () => {
  const [progress, setProgress] = useState(null);
  const [resumeScore, setResumeScore] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");

    // Progress (readiness, aptitude, coding, mock interviews, streak,
    // activity) comes from the existing /progress/me endpoint. The resume
    // score is computed on the client from the actual saved resume, using
    // the same scoring utility the Resume Builder page already uses, so
    // it always matches what's shown there — no new backend endpoint
    // needed for either.
    Promise.all([
      getMyProgress(),
      getMyResume()
        .then((data) => fromApiResume(data))
        .catch(() => fromApiResume()),
    ])
      .then(([progressData, resume]) => {
        if (cancelled) return;
        setProgress(progressData);
        setResumeScore(getResumeScore(resume).score);
      })
      .catch(() => {
        if (!cancelled) setError("Couldn't load your progress right now. Please try again.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const achievements = useMemo(
    () => (progress ? getAchievements(progress, resumeScore) : []),
    [progress, resumeScore]
  );
  const earnedCount = achievements.filter((a) => a.earned).length;

  return (
    <section className="py-5 dashboard-page">
      <div className="container py-3">
        <motion.div {...fadeUp()} className="d-flex align-items-start gap-3 mb-4">
          <div className="dashboard-greeting-icon">
            <i className="bi bi-graph-up-arrow"></i>
          </div>
          <div>
            <span className="eyebrow">Progress</span>
            <h2 className="font-display fw-bold mb-1">Your Placement Progress</h2>
            <p className="text-muted mb-0">
              Everything you've built across aptitude, coding, interviews and your resume, in one place.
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
            {/* Overall readiness + progress cards */}
            <motion.div {...fadeUp(0.05)} className="row g-4 mb-4">
              <div className="col-lg-4">
                <div className="card-cp readiness-hero p-4 h-100 d-flex flex-column align-items-center justify-content-center text-center">
                  <span className="eyebrow mb-2">Overall Placement Readiness</span>
                  <ReadinessGauge value={progress.placementReadiness} />
                  <p className="text-muted small mb-0 mt-2">
                    Blended from aptitude, coding, interviews &amp; resume
                  </p>
                </div>
              </div>

              <div className="col-lg-8">
                <div className="row g-3 h-100">
                  <div className="col-sm-6">
                    <StatCard
                      icon="bi-calculator-fill"
                      label="Aptitude Performance"
                      value={progress.aptitude.score}
                      suffix="%"
                      helper={`${progress.aptitude.testsTaken} tests taken`}
                      accent="sage"
                      index={0}
                    />
                  </div>
                  <div className="col-sm-6">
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
                  <div className="col-sm-6">
                    <StatCard
                      icon="bi-camera-video-fill"
                      label="Mock Interview Progress"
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
                  <div className="col-sm-6">
                    <StatCard
                      icon="bi-file-earmark-person-fill"
                      label="Resume Score"
                      value={resumeScore ?? 0}
                      suffix="%"
                      helper={resumeScore ? "From your saved resume" : "Build your resume to score it"}
                      accent="sage"
                      index={3}
                    />
                  </div>
                  <div className="col-12">
                    <StatCard
                      icon="bi-fire"
                      label="Practice Streak"
                      value={progress.streak.current}
                      suffix="days"
                      helper={`Longest streak: ${progress.streak.longest} days`}
                      accent="amber"
                      index={4}
                    />
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Skill / track progress bars */}
            <motion.div {...fadeUp(0.1)} className="row g-4 mb-4">
              <div className="col-lg-6">
                <div className="card-cp p-4 h-100">
                  <h6 className="chart-card-title mb-3">Track breakdown</h6>
                  <SkillProgressBar label="Aptitude" percent={progress.aptitude.score} />
                  <SkillProgressBar label="Coding" percent={progress.coding.percent} />
                  <SkillProgressBar label="Mock Interview" percent={progress.mockInterviews.averageScore} />
                  <SkillProgressBar label="Resume" percent={resumeScore ?? 0} />
                  <SkillProgressBar
                    label="Streak (of 7 days)"
                    percent={Math.min(100, ((progress.streak.current || 0) / 7) * 100)}
                    valueLabel={`${progress.streak.current}/7`}
                  />
                </div>
              </div>
              <div className="col-lg-6">
                <div className="card-cp p-4 h-100">
                  <h6 className="chart-card-title mb-3">Readiness trend</h6>
                  <ReadinessTrendChart readinessHistory={progress.readinessHistory} />
                </div>
              </div>
            </motion.div>

            {/* Aptitude & coding performance charts (existing components) */}
            <motion.div {...fadeUp(0.15)} className="row g-4 mb-4">
              <div className="col-lg-6">
                <div className="card-cp p-4 h-100">
                  <h6 className="chart-card-title mb-3">Aptitude performance</h6>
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
            </motion.div>

            {/* Achievements */}
            <motion.div {...fadeUp(0.2)} className="mb-4">
              <div className="card-cp p-4">
                <div className="d-flex align-items-center justify-content-between mb-3">
                  <h6 className="chart-card-title mb-0">Achievements</h6>
                  <span className="chip chip-neutral">
                    {earnedCount} / {achievements.length} unlocked
                  </span>
                </div>
                <AchievementsGrid achievements={achievements} />
              </div>
            </motion.div>

            {/* Recent activity */}
            <motion.div {...fadeUp(0.25)} className="row g-4">
              <div className="col-12">
                <div className="card-cp p-4">
                  <h6 className="chart-card-title mb-3">Recent activity</h6>
                  <RecentActivity items={progress.recentActivity} />
                </div>
              </div>
            </motion.div>
          </>
        )}
      </div>
    </section>
  );
};

export default Progress;
