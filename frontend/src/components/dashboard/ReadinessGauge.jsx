import { useRef } from "react";
import { useChartInstance } from "../../hooks/useChartInstance.js";
import { useThemeColors } from "../../hooks/useThemeColors.js";

const ReadinessGauge = ({ value = 0 }) => {
  const canvasRef = useRef(null);
  const colors = useThemeColors();

  const ringColor = value >= 75 ? colors.sage : value >= 45 ? colors.amber : colors.danger;

  // Draws the "78%" label + caption in the doughnut's empty center.
  const centerTextPlugin = {
    id: "readinessCenterText",
    beforeDraw(chart) {
      const { ctx, chartArea } = chart;
      if (!chartArea) return;
      const centerX = (chartArea.left + chartArea.right) / 2;
      const centerY = (chartArea.top + chartArea.bottom) / 2;

      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      ctx.font = `700 30px ${colors.fontBody}`;
      ctx.fillStyle = colors.text;
      ctx.fillText(`${value}%`, centerX, centerY - 6);

      ctx.font = `600 11px ${colors.fontBody}`;
      ctx.fillStyle = colors.textMuted;
      ctx.fillText("READY", centerX, centerY + 16);
      ctx.restore();
    },
  };

  useChartInstance(
    canvasRef,
    () => ({
      type: "doughnut",
      data: {
        labels: ["Readiness", "Remaining"],
        datasets: [
          {
            data: [value, Math.max(0, 100 - value)],
            backgroundColor: [ringColor, colors.borderHairline],
            borderWidth: 0,
            borderRadius: 8,
            spacing: 2,
          },
        ],
      },
      options: {
        cutout: "78%",
        responsive: true,
        maintainAspectRatio: false,
        animation: { duration: 700, easing: "easeOutQuart" },
        plugins: {
          legend: { display: false },
          tooltip: { enabled: false },
        },
      },
      plugins: [centerTextPlugin],
    }),
    [value, colors]
  );

  return (
    <div className="readiness-gauge">
      <canvas ref={canvasRef} role="img" aria-label={`Placement readiness ${value}%`}></canvas>
    </div>
  );
};

export default ReadinessGauge;
