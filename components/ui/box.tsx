import type { ComponentPropsWithRef, ElementType, ReactNode } from "react";

type BoxProps<E extends ElementType> = {
  as?: E;
  className?: string;
  children?: ReactNode;
} & Omit<ComponentPropsWithRef<E>, "as" | "className" | "children">;

export function Box<E extends ElementType = "div">({
  as,
  className,
  children,
  ...rest
}: BoxProps<E>) {
  const Component = (as ?? "div") as ElementType;
  return (
    <Component className={className} {...rest}>
      {children}
    </Component>
  );
}
