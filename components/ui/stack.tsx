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

const directionClass: Record<Direction, string> = {
  row: "flex-row",
  column: "flex-col",
};

const gapClass: Record<Gap, string> = {
  none: "gap-0",
  xs: "gap-1",
  sm: "gap-2",
  md: "gap-4",
  lg: "gap-6",
};

const alignClass: Record<Align, string> = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
};

const justifyClass: Record<Justify, string> = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
};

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
  const classes = [
    "flex",
    directionClass[direction],
    gapClass[gap],
    align ? alignClass[align] : "",
    justify ? justifyClass[justify] : "",
    wrap ? "flex-wrap" : "",
    className ?? "",
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <Box as={as} className={classes} sx={sx}>
      {children}
    </Box>
  );
}
