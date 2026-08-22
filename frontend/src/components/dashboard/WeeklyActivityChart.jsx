import { useRef } from "react";
import { useChartInstance } from "../../hooks/useChartInstance.js";
import { useThemeColors } from "../../hooks/useThemeColors.js";

const WeeklyActivityChart = ({ weeklyActivity = [] }) => {
  const canvasRef = useRef(null);
  const colors = useThemeColors();

  useChartInstance(
    canvasRef,
    () => ({
      type: "bar",
      data: {
        labels: weeklyActivity.map((d) => d.label),
        datasets: [
          {
            label: "Practice sessions",
            data: weeklyActivity.map((d) => d.count),
            backgroundColor: colors.sage,
            hoverBackgroundColor: colors.sageDark,
            borderRadius: 6,
            barThickness: 26,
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
            callbacks: { label: (ctx) => `${ctx.parsed.y} session${ctx.parsed.y === 1 ? "" : "s"}` },
          },
        },
        scales: {
          x: { grid: { display: false }, ticks: { color: colors.textMuted } },
          y: {
            beginAtZero: true,
            ticks: { color: colors.textMuted, precision: 0 },
            grid: { color: colors.borderHairline },
          },
        },
      },
    }),
    [weeklyActivity, colors]
  );

  return (
    <div className="chart-canvas-wrap chart-canvas-wrap--short">
      <canvas ref={canvasRef}></canvas>
    </div>
  );
};

export default WeeklyActivityChart;
