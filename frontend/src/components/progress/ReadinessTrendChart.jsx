import { useRef } from "react";
import { useChartInstance } from "../../hooks/useChartInstance.js";
import { useThemeColors } from "../../hooks/useThemeColors.js";

// Line chart of the placement-readiness snapshots recorded in
// Progress.readinessHistory (one point per day, at most 30). Built the
// same way as the existing dashboard charts (useChartInstance +
// useThemeColors) so it automatically follows light/dark mode and never
// touches Chart.js or theming directly.
const ReadinessTrendChart = ({ readinessHistory = [] }) => {
  const canvasRef = useRef(null);
  const colors = useThemeColors();

  const labels = readinessHistory.map((point) =>
    new Date(point.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })
  );
  const values = readinessHistory.map((point) => point.value);

  useChartInstance(
    canvasRef,
    () => {
      if (readinessHistory.length === 0) return null;
      return {
        type: "line",
        data: {
          labels,
          datasets: [
            {
              label: "Placement readiness",
              data: values,
              borderColor: colors.sage,
              backgroundColor: colors.sageTint,
              pointBackgroundColor: colors.sage,
              pointBorderColor: colors.surface,
              pointRadius: 4,
              pointHoverRadius: 6,
              borderWidth: 2,
              fill: true,
              tension: 0.35,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          animation: { duration: 600, easing: "easeOutQuart" },
          plugins: {
            legend: { display: false },
            tooltip: {
              backgroundColor: colors.surface,
              titleColor: colors.text,
              bodyColor: colors.textSecondary,
              borderColor: colors.border,
              borderWidth: 1,
              padding: 10,
              callbacks: { label: (ctx) => `${ctx.parsed.y}% ready` },
            },
          },
          scales: {
            x: { grid: { display: false }, ticks: { color: colors.textMuted } },
            y: {
              min: 0,
              max: 100,
              ticks: { color: colors.textMuted, callback: (v) => `${v}%` },
              grid: { color: colors.borderHairline },
            },
          },
        },
      };
    },
    [readinessHistory, colors]
  );

  if (readinessHistory.length === 0) {
    return (
      <div className="text-center py-5">
        <i className="bi bi-graph-up-arrow fs-3 text-muted d-block mb-2"></i>
        <p className="text-muted mb-0">Your readiness trend will appear here once you start practicing.</p>
      </div>
    );
  }

  return (
    <div className="chart-canvas-wrap">
      <canvas ref={canvasRef}></canvas>
    </div>
  );
};

export default ReadinessTrendChart;
