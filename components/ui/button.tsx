import type { ButtonHTMLAttributes, ChangeEvent, ReactNode } from "react";
import { css, cx } from "@emotion/css";
import type { Sx } from "@/lib/sx";
import { theme } from "@/lib/theme";

// ボタンの見た目バリアント / サイズの種類
type Variant = "primary" | "secondary" | "ghost" | "accent" | "danger";
type Size = "sm" | "md";

// すべてのバリアントに共通する基本スタイル
const baseSx: Sx = {
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "0.375rem",
  borderRadius: theme.radii.pill,
  fontWeight: 500,
  userSelect: "none",
  transition: "background-color 150ms, color 150ms, border-color 150ms",
  "&:focus": { outline: "none" },
  "&:focus-visible": {
    outline: `2px solid ${theme.colors.primary}`,
    outlineOffset: "2px",
  },
};

// バリアントごとの配色・装飾
const variantSx: Record<Variant, Sx> = {
  primary: {
    backgroundColor: theme.colors.primary,
    color: theme.colors.surface,
    boxShadow: theme.shadows.soft,
    "&:hover": { backgroundColor: theme.colors.primaryHover },
  },
  secondary: {
    backgroundColor: theme.colors.surface,
    border: `1px solid ${theme.colors.primaryBorder}`,
    color: theme.colors.primaryText,
    "&:hover": { backgroundColor: theme.colors.primarySoft },
  },
  ghost: {
    backgroundColor: theme.colors.surface,
    border: `1px solid ${theme.colors.surfaceBorder}`,
    color: theme.colors.text,
    "&:hover": { backgroundColor: theme.colors.surfaceMuted },
  },
  accent: {
    backgroundColor: theme.colors.accent,
    color: theme.colors.surface,
    boxShadow: theme.shadows.soft,
    "&:hover": { backgroundColor: theme.colors.accentHover },
  },
  danger: {
    backgroundColor: theme.colors.danger,
    color: theme.colors.surface,
    boxShadow: theme.shadows.soft,
    "&:hover": { backgroundColor: theme.colors.dangerHover },
  },
};

// サイズごとの文字サイズと余白
const sizeSx: Record<Size, Sx> = {
  sm: {
    fontSize: "0.75rem",
    lineHeight: "1rem",
    padding: "0.375rem 0.75rem",
  },
  md: {
    fontSize: "0.875rem",
    lineHeight: "1.25rem",
    padding: "0.5rem 1rem",
  },
};

const disabledSx: Sx = {
  opacity: 0.4,
  cursor: "not-allowed",
};

// バリアント・サイズ・disabled 状態・追加 sx を合成して 1 つの className を作る
const buildClass = (
  variant: Variant,
  size: Size,
  disabled: boolean,
  sx?: Sx,
  extra?: string,
) => {
  const merged: Sx = {
    ...baseSx,
    ...variantSx[variant],
    ...sizeSx[size],
    cursor: disabled ? "not-allowed" : "pointer",
    ...(disabled ? disabledSx : {}),
    ...sx,
  };
  return cx(css(merged), extra);
};

type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> & {
  variant?: Variant;
  size?: Size;
  className?: string;
  sx?: Sx;
  children?: ReactNode;
};

// プロジェクト共通のボタンプリミティブ。直接 <button> を書かずにこれを使う
export function Button({
  variant = "primary",
  size = "md",
  className,
  sx,
  type = "button",
  disabled,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={buildClass(variant, size, !!disabled, sx, className)}
      {...rest}
    >
      {children}
    </button>
  );
}

type UploadButtonProps = {
  accept?: string;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
  variant?: Variant;
  size?: Size;
  className?: string;
  sx?: Sx;
  children: ReactNode;
};

const labelFocusSx: Sx = {
  "&:focus-within": {
    outline: `2px solid ${theme.colors.primary}`,
    outlineOffset: "2px",
  },
};

// クリックするとファイルピッカーが開くボタン。<input type="file"> を隠して <label> をボタン風に見せる
export function UploadButton({
  accept,
  multiple,
  onFiles,
  variant = "primary",
  size = "md",
  className,
  sx,
  children,
}: UploadButtonProps) {
  // 選んだファイルを親に渡す。同じファイルを連続で選べるよう value をリセットする
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length) onFiles(files);
    e.target.value = "";
  };
  return (
    <label className={buildClass(variant, size, false, { ...labelFocusSx, ...sx }, className)}>
      {children}
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        className={css({ display: "none" })}
        onChange={handleChange}
      />
    </label>
  );
}
