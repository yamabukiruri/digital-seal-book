// プロジェクト全体のデザイントークン (色・角丸・影)
// hex/rgb は必ずここに集約する。コンポーネント側で直接書かない
export const theme = {
  colors: {
    primary: "#1e3a5f",
    primaryHover: "#15294a",
    primarySoft: "#eef2f8",
    primaryBorder: "#c4d0de",
    primaryText: "#1e3a5f",

    accent: "#2a4a6f",
    accentHover: "#1e3a5f",

    surface: "#ffffff",
    surfaceMuted: "#f6f9fc",
    surfaceBorder: "#e1e6ec",

    text: "#2c3540",
    textMuted: "#6b7a8a",
    textFaint: "#a3afba",

    pageBgFrom: "#eaf1f8",
    pageBgTo: "#ffffff",

    canvasPaper: "#ffffff",
    canvasOverlay: "#eef3f9",
    canvasFoldLine: "#c4d0dc",
    canvasBorder: "#d6dee6",
    canvasShadow: "rgba(30, 58, 95, 0.16)",
    spineHighlight: "rgba(255, 255, 255, 0.18)",

    overlayScrim: "rgba(30, 58, 95, 0.42)",

    danger: "#a04a3c",
    dangerHover: "#823a30",
  },
  radii: {
    sm: "0.5rem",
    md: "1rem",
    lg: "1.5rem",
    pill: "9999px",
  },
  shadows: {
    soft: "0 4px 16px rgba(30, 58, 95, 0.14)",
    card: "0 8px 24px rgba(30, 58, 95, 0.14)",
    fab: "0 6px 20px rgba(30, 58, 95, 0.24)",
  },
} as const;

export type Theme = typeof theme;

// Tailwind v4 のデフォルトブレークポイントと一致させた数値定義。
// JS から参照する場合はこちら、CSS は Tailwind の sm:/md:/lg:/xl: utilities を使う。
export const breakpoints = {
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
} as const;

export type Breakpoint = keyof typeof breakpoints;

// 背表紙の色プリセット (UI からユーザーが選択)
export const spinePalette = [
  { name: "濃紺", value: "#1e3a5f" },
  { name: "ブラウン", value: "#8b6f47" },
  { name: "ボルドー", value: "#6b1e2e" },
  { name: "深緑", value: "#2f5d3a" },
  { name: "チャコール", value: "#2c3540" },
  { name: "ベージュ", value: "#c9b48f" },
] as const;

export type SpineColor = (typeof spinePalette)[number]["value"];

// camelCase → kebab-case (CSS 変数名に整形するため)
const toKebab = (value: string) => value.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`);

// theme オブジェクト 1 グループを CSS 変数宣言の文字列に変換
const cssEntries = (group: Record<string, string>, prefix: string) =>
  Object.entries(group)
    .map(([key, val]) => `  --theme-${prefix}-${toKebab(key)}: ${val};`)
    .join("\n");

// app/layout.tsx で <style> として注入される CSS 変数定義
// これで Tailwind トークンと theme.ts の値が常に同期する
export const themeCssText = `:root {\n${[
  cssEntries(theme.colors, "color"),
  cssEntries(theme.radii, "radius"),
  cssEntries(theme.shadows, "shadow"),
].join("\n")}\n}`;
