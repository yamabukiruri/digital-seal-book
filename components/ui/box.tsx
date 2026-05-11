import type { ComponentPropsWithRef, ElementType, ReactNode } from "react";
import { css, cx } from "@emotion/css";
import type { Sx } from "@/lib/sx";

type BoxProps<E extends ElementType> = {
  as?: E;
  sx?: Sx;
  className?: string;
  children?: ReactNode;
} & Omit<ComponentPropsWithRef<E>, "as" | "sx" | "className" | "children">;

export function Box<E extends ElementType = "div">({
  as,
  sx,
  className,
  children,
  ...rest
}: BoxProps<E>) {
  const Component = (as ?? "div") as ElementType;
  const sxClass = sx ? css(sx) : undefined;
  return (
    <Component className={cx(sxClass, className)} {...rest}>
      {children}
    </Component>
  );
}
