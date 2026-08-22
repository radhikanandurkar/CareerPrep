import { useMemo } from "react";
import { useTheme } from "../context/ThemeContext.jsx";

const readVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

// Pulls the CareerPrep design tokens straight from the CSS custom
// properties so Chart.js colors always match the active light/dark theme.
// Re-reads whenever `theme` flips, since that's when the values on <html>
// actually change.
export const useThemeColors = () => {
  const { theme } = useTheme();

  return useMemo(
    () => ({
      sage: readVar("--cp-sage"),
      sageDark: readVar("--cp-sage-dark"),
      sageTint: readVar("--cp-sage-tint"),
      sageTintStrong: readVar("--cp-sage-tint-strong"),
      amber: readVar("--cp-amber"),
      amberDark: readVar("--cp-amber-dark"),
      amberTint: readVar("--cp-amber-tint"),
      info: readVar("--cp-info"),
      infoTint: readVar("--cp-info-tint"),
      danger: readVar("--cp-danger"),
      dangerTint: readVar("--cp-danger-tint"),
      text: readVar("--cp-text"),
      textSecondary: readVar("--cp-text-secondary"),
      textMuted: readVar("--cp-text-muted"),
      border: readVar("--cp-border"),
      borderHairline: readVar("--cp-border-hairline"),
      surface: readVar("--cp-surface-raised"),
      fontBody: readVar("--cp-font-body") || "Inter, sans-serif",
    }),
    [theme]
  );
};
