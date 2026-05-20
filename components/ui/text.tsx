import type { ElementType, ReactNode } from "react";
import type { Sx } from "@/lib/sx";
import { theme } from "@/lib/theme";
import { Box } from "./box";

type Variant = "heading" | "title" | "body" | "small" | "tiny";
type Tone = "default" | "muted" | "faint" | "primary";

type TextProps = {
  as?: ElementType;
  variant?: Variant;
  tone?: Tone;
  align?: "left" | "center" | "right";
  className?: string;
  sx?: Sx;
  children?: ReactNode;
};

// 文字サイズ・行間・太さのプリセット
const variantSx: Record<Variant, Sx> = {
  heading: {
    fontSize: "1.5rem",
    lineHeight: "2rem",
    fontWeight: 600,
    letterSpacing: "-0.025em",
  },
  title: {
    fontSize: "1.125rem",
    lineHeight: "1.75rem",
    fontWeight: 600,
    letterSpacing: "-0.025em",
  },
  body: { fontSize: "0.875rem", lineHeight: "1.25rem" },
  small: { fontSize: "0.75rem", lineHeight: "1rem" },
  tiny: { fontSize: "11px" },
};

// 文字色のプリセット (theme から取得)
const toneColor: Record<Tone, string> = {
  default: theme.colors.text,
  muted: theme.colors.textMuted,
  faint: theme.colors.textFaint,
  primary: theme.colors.primaryText,
};

// 明示的に as 指定が無いときに使うデフォルトのタグ
const defaultTag: Record<Variant, ElementType> = {
  heading: "h1",
  title: "h2",
  body: "p",
  small: "p",
  tiny: "p",
};

// 文字表示用プリミティブ。variant でサイズと既定タグを、tone で色をプリセットから選ぶ
export function Text({
  as,
  variant = "body",
  tone = "default",
  align,
  className,
  sx,
  children,
}: TextProps) {
  const baseSx: Sx = {
    ...variantSx[variant],
    color: toneColor[tone],
    ...(align ? { textAlign: align } : {}),
    ...sx,
  };
  return (
    <Box as={as ?? defaultTag[variant]} className={className} sx={baseSx}>
      {children}
    </Box>
  );
}
