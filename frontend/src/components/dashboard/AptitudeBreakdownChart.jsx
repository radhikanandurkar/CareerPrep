import { useRef } from "react";
import { useChartInstance } from "../../hooks/useChartInstance.js";
import { useThemeColors } from "../../hooks/useThemeColors.js";

const AptitudeBreakdownChart = ({ quant = 0, logical = 0, verbal = 0, dataInterpretation = 0 }) => {
  const canvasRef = useRef(null);
  const colors = useThemeColors();

  useChartInstance(
    canvasRef,
    () => ({
      type: "bar",
      data: {
        labels: ["Quantitative", "Logical Reasoning", "Verbal Ability", "Data Interpretation"],
        datasets: [
          {
            data: [quant, logical, verbal, dataInterpretation],
            backgroundColor: [colors.sage, colors.amber, colors.info, colors.danger],
            borderRadius: 8,
            barThickness: 22,
          },
        ],
      },
      options: {
        indexAxis: "y",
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
            callbacks: { label: (ctx) => `${ctx.parsed.x}%` },
          },
        },
        scales: {
          x: {
            min: 0,
            max: 100,
            grid: { color: colors.borderHairline },
            ticks: { color: colors.textMuted, callback: (v) => `${v}%` },
          },
          y: {
            grid: { display: false },
            ticks: { color: colors.textSecondary, font: { weight: 500 } },
          },
        },
      },
    }),
    [quant, logical, verbal, dataInterpretation, colors]
  );

  return (
    <div className="chart-canvas-wrap">
      <canvas ref={canvasRef}></canvas>
    </div>
  );
};

export default AptitudeBreakdownChart;
