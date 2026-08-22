import { useEffect, useRef } from "react";
import { Chart } from "chart.js/auto";

// Creates a Chart.js instance on the given canvas ref and tears it down
// (and rebuilds it) whenever `deps` changes — e.g. new data from the API,
// or the theme flipping between light/dark. `buildConfig` should return a
// full Chart.js config object, or null/undefined to skip rendering (no data yet).
export const useChartInstance = (canvasRef, buildConfig, deps = []) => {
  const chartRef = useRef(null);

  useEffect(() => {
    if (!canvasRef.current) return undefined;
    const config = buildConfig();
    if (!config) return undefined;

    chartRef.current = new Chart(canvasRef.current, config);

    return () => {
      chartRef.current?.destroy();
      chartRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return chartRef;
};
