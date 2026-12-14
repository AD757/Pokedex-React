/**
 * Design tokens for the Pokédex UI.
 *
 * A single source of truth for colors, typography, spacing, radii, shadows and
 * breakpoints so every component shares the same visual language. These tokens
 * are purely presentational and do not affect application behaviour.
 */
export const tokens = {
  colors: {
    bg: "#0b0d13",
    bgSoft: "#10131c",
    surface: "rgba(255, 255, 255, 0.045)",
    surfaceSolid: "#161a24",
    surfaceHover: "rgba(255, 255, 255, 0.075)",
    border: "rgba(255, 255, 255, 0.09)",
    borderStrong: "rgba(255, 255, 255, 0.18)",
    text: "#f3f5f9",
    textMuted: "#9aa4b8",
    textFaint: "#636e83",
    primary: "#ff5350",
    primaryStrong: "#ff3b3b",
    primarySoft: "rgba(255, 83, 80, 0.16)",
    accent: "#ffcb05",
    danger: "#ff5c5c",
    dangerSoft: "rgba(255, 92, 92, 0.14)",
    onPrimary: "#ffffff",
    statLow: "#ff6b6b",
    statMid: "#f5b545",
    statGood: "#d8e25e",
    statHigh: "#56d364",
  },
  fonts: {
    base: `-apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", Roboto, Helvetica, Arial, sans-serif`,
  },
  radii: {
    sm: "8px",
    md: "12px",
    lg: "18px",
    xl: "28px",
    pill: "999px",
  },
  shadows: {
    sm: "0 1px 2px rgba(0, 0, 0, 0.3)",
    md: "0 12px 30px -14px rgba(0, 0, 0, 0.6)",
    lg: "0 26px 60px -22px rgba(0, 0, 0, 0.7)",
    glow: "0 14px 40px -14px rgba(255, 83, 80, 0.55)",
  },
  transitions: {
    base: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
    slow: "all 0.35s cubic-bezier(0.4, 0, 0.2, 1)",
  },
  media: {
    lg: "(max-width: 1024px)",
    md: "(max-width: 768px)",
  },
};

export default tokens;
