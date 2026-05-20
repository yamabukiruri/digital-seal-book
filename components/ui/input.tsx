import type { InputHTMLAttributes } from "react";
import { css, cx } from "@emotion/css";
import type { Sx } from "@/lib/sx";
import { theme } from "@/lib/theme";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "className"> & {
  className?: string;
  sx?: Sx;
};

const baseSx: Sx = {
  padding: "0.25rem 0.5rem",
  borderRadius: theme.radii.sm,
  border: `1px solid ${theme.colors.surfaceBorder}`,
  backgroundColor: theme.colors.surface,
  color: theme.colors.text,
  fontSize: "0.875rem",
  lineHeight: "1.25rem",
  "&:focus": { outline: "none" },
  "&:focus-visible": { borderColor: theme.colors.primary },
  "&:disabled": { opacity: 0.5 },
};

// テキスト入力用プリミティブ。生の <input> を書く代わりにこれを使う
export function Input({ className, sx, ...rest }: Props) {
  return (
    <input className={cx(css({ ...baseSx, ...sx }), className)} {...rest} />
  );
}
