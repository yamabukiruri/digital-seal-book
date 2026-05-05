import type { InputHTMLAttributes } from "react";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "className"> & {
  className?: string;
};

const baseClass =
  "px-2 py-1 rounded-sm border border-surface-border bg-surface text-text text-sm focus:outline-none focus-visible:border-primary disabled:opacity-50";

export function Input({ className, ...rest }: Props) {
  const classes = [baseClass, className ?? ""].filter(Boolean).join(" ");
  return <input className={classes} {...rest} />;
}
