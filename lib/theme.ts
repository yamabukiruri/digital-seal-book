export const theme = {
  colors: {
    primary: "#f472b6",
    primaryHover: "#ec4899",
    primarySoft: "#fdf2f8",
    primaryBorder: "#fbcfe8",
    primaryText: "#be185d",

    accent: "#a78bfa",
    accentHover: "#8b5cf6",

    surface: "#ffffff",
    surfaceMuted: "#fafafa",
    surfaceBorder: "#e5e7eb",

    text: "#3f3f46",
    textMuted: "#71717a",
    textFaint: "#a1a1aa",

    pageBgFrom: "#fff1f6",
    pageBgTo: "#ffffff",

    canvasPaper: "#fffaf3",
    canvasOverlay: "#fde7f0",
    canvasFoldLine: "#e9c8d5",
    canvasBorder: "#fbcfe8",
  },
  radii: {
    sm: "0.5rem",
    md: "1rem",
    lg: "1.5rem",
    pill: "9999px",
  },
  shadows: {
    soft: "0 4px 16px rgba(244, 114, 182, 0.18)",
    card: "0 8px 24px rgba(190, 24, 93, 0.12)",
  },
} as const;

export type Theme = typeof theme;

const toKebab = (value: string) => value.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);

const cssEntries = (group: Record<string, string>, prefix: string) =>
  Object.entries(group)
    .map(([key, val]) => `  --theme-${prefix}-${toKebab(key)}: ${val};`)
    .join("\n");

export const themeCssText = `:root {\n${[
  cssEntries(theme.colors, "color"),
  cssEntries(theme.radii, "radius"),
  cssEntries(theme.shadows, "shadow"),
].join("\n")}\n}`;
