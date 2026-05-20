import type { ElementType, ReactNode } from "react";
import type { Sx } from "@/lib/sx";
import { Box } from "./box";

type Direction = "row" | "column";
type Gap = "none" | "xs" | "sm" | "md" | "lg";
type Align = "start" | "center" | "end" | "stretch";
type Justify = "start" | "center" | "end" | "between";

type StackProps = {
  as?: ElementType;
  direction?: Direction;
  gap?: Gap;
  align?: Align;
  justify?: Justify;
  wrap?: boolean;
  className?: string;
  sx?: Sx;
  children?: ReactNode;
};

const directionValue: Record<Direction, "row" | "column"> = {
  row: "row",
  column: "column",
};

const gapValue: Record<Gap, string | number> = {
  none: 0,
  xs: "0.25rem",
  sm: "0.5rem",
  md: "1rem",
  lg: "1.5rem",
};

const alignValue: Record<Align, string> = {
  start: "flex-start",
  center: "center",
  end: "flex-end",
  stretch: "stretch",
};

const justifyValue: Record<Justify, string> = {
  start: "flex-start",
  center: "center",
  end: "flex-end",
  between: "space-between",
};

// flex レイアウト用のプリミティブ。direction/gap/align/justify を意味のあるキーで指定する
export function Stack({
  as,
  direction = "column",
  gap = "md",
  align,
  justify,
  wrap,
  className,
  sx,
  children,
}: StackProps) {
  const baseSx: Sx = {
    display: "flex",
    flexDirection: directionValue[direction],
    gap: gapValue[gap],
    ...(align ? { alignItems: alignValue[align] } : {}),
    ...(justify ? { justifyContent: justifyValue[justify] } : {}),
    ...(wrap ? { flexWrap: "wrap" } : {}),
    ...sx,
  };
  return (
    <Box as={as} className={className} sx={baseSx}>
      {children}
    </Box>
  );
}
