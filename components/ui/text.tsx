import type { ElementType, ReactNode } from "react";
import { Box } from "./box";

type Variant = "heading" | "title" | "body" | "small" | "tiny";
type Tone = "default" | "muted" | "faint" | "primary";

type TextProps = {
  as?: ElementType;
  variant?: Variant;
  tone?: Tone;
  align?: "left" | "center" | "right";
  className?: string;
  children?: ReactNode;
};

const variantClass: Record<Variant, string> = {
  heading: "text-2xl font-semibold tracking-tight",
  title: "text-lg font-semibold tracking-tight",
  body: "text-sm",
  small: "text-xs",
  tiny: "text-[11px]",
};

const toneClass: Record<Tone, string> = {
  default: "text-text",
  muted: "text-text-muted",
  faint: "text-text-faint",
  primary: "text-primary-text",
};

const alignClass = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
} as const;

const defaultTag: Record<Variant, ElementType> = {
  heading: "h1",
  title: "h2",
  body: "p",
  small: "p",
  tiny: "p",
};

export function Text({
  as,
  variant = "body",
  tone = "default",
  align,
  className,
  children,
}: TextProps) {
  const classes = [
    variantClass[variant],
    toneClass[tone],
    align ? alignClass[align] : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <Box as={as ?? defaultTag[variant]} className={classes}>
      {children}
    </Box>
  );
}
