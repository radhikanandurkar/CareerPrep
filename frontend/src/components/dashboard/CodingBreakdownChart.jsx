import { useRef } from "react";
import { useChartInstance } from "../../hooks/useChartInstance.js";
import { useThemeColors } from "../../hooks/useThemeColors.js";

const CodingBreakdownChart = ({ easySolved = 0, mediumSolved = 0, hardSolved = 0, totalProblems = 300 }) => {
  const canvasRef = useRef(null);
  const colors = useThemeColors();

  const solved = easySolved + mediumSolved + hardSolved;
  const remaining = Math.max(0, totalProblems - solved);

  useChartInstance(
    canvasRef,
    () => ({
      type: "bar",
      data: {
        labels: ["Problems solved"],
        datasets: [
          { label: "Easy", data: [easySolved], backgroundColor: colors.sageTintStrong, borderRadius: 6 },
          { label: "Medium", data: [mediumSolved], backgroundColor: colors.amber, borderRadius: 6 },
          { label: "Hard", data: [hardSolved], backgroundColor: colors.danger, borderRadius: 6 },
          { label: "Remaining", data: [remaining], backgroundColor: colors.borderHairline, borderRadius: 6 },
        ],
      },
      options: {
        indexAxis: "y",
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 600, easing: "easeOutQuart" },
        plugins: {
          legend: {
            position: "bottom",
            labels: { color: colors.textSecondary, usePointStyle: true, boxWidth: 8, padding: 16 },
          },
          tooltip: {
            backgroundColor: colors.surface,
            titleColor: colors.text,
            bodyColor: colors.textSecondary,
            borderColor: colors.border,
            borderWidth: 1,
            padding: 10,
          },
        },
        scales: {
          x: {
            stacked: true,
            max: totalProblems,
            grid: { color: colors.borderHairline },
            ticks: { color: colors.textMuted },
          },
          y: {
            stacked: true,
            grid: { display: false },
            ticks: { color: colors.textSecondary, font: { weight: 500 } },
          },
        },
      },
    }),
    [easySolved, mediumSolved, hardSolved, totalProblems, colors]
  );

  return (
    <div className="chart-canvas-wrap chart-canvas-wrap--short">
      <canvas ref={canvasRef}></canvas>
    </div>
  );
};

export default CodingBreakdownChart;
