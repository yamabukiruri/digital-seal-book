import type { ButtonHTMLAttributes, ChangeEvent, ReactNode } from "react";

type Variant = "primary" | "secondary" | "ghost" | "accent" | "danger";
type Size = "sm" | "md";

const baseClass =
  "inline-flex items-center justify-center gap-1.5 rounded-pill font-medium select-none transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-primary";

const variantClass: Record<Variant, string> = {
  primary: "bg-primary text-surface hover:bg-primary-hover shadow-soft",
  secondary:
    "bg-surface border border-primary-border text-primary-text hover:bg-primary-soft",
  ghost:
    "bg-surface border border-surface-border text-text hover:bg-surface-muted",
  accent: "bg-accent text-surface hover:bg-accent-hover shadow-soft",
  danger: "bg-danger text-surface hover:bg-danger-hover shadow-soft",
};

const sizeClass: Record<Size, string> = {
  sm: "text-xs px-3 py-1.5",
  md: "text-sm px-4 py-2",
};

const buildClass = (variant: Variant, size: Size, extra?: string, disabled?: boolean) =>
  [
    baseClass,
    variantClass[variant],
    sizeClass[size],
    disabled ? "opacity-40 cursor-not-allowed" : "cursor-pointer",
    extra ?? "",
  ]
    .filter(Boolean)
    .join(" ");

type ButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "className"> & {
  variant?: Variant;
  size?: Size;
  className?: string;
  children?: ReactNode;
};

export function Button({
  variant = "primary",
  size = "md",
  className,
  type = "button",
  disabled,
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      disabled={disabled}
      className={buildClass(variant, size, className, disabled)}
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
  children: ReactNode;
};

export function UploadButton({
  accept,
  multiple,
  onFiles,
  variant = "primary",
  size = "md",
  className,
  children,
}: UploadButtonProps) {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    if (files.length) onFiles(files);
    e.target.value = "";
  };
  return (
    <label
      className={`${buildClass(variant, size, className)} focus-within:ring-2 focus-within:ring-primary`}
    >
      {children}
      <input
        type="file"
        accept={accept}
        multiple={multiple}
        className="hidden"
        onChange={handleChange}
      />
    </label>
  );
}
