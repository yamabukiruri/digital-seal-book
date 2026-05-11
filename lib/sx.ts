import type { CSSObject } from "@emotion/serialize";
import { breakpoints } from "./theme";

/**
 * UI プリミティブの `sx` プロパティ用の型。
 * MUI の `sx` と同じく CSS-in-JS のオブジェクトを受け取る。
 *
 * 使い方:
 *   <Box sx={{ display: "flex", gap: "1rem", color: theme.colors.primary }}>
 *     ...
 *   </Box>
 *
 * 色やサイズなどは `lib/theme.ts` を直接 import して参照する。
 */
export type Sx = CSSObject;

/** sx 内で使うレスポンシブメディアクエリ */
export const sm = `@media (min-width: ${breakpoints.sm}px)`;
export const md = `@media (min-width: ${breakpoints.md}px)`;
export const lg = `@media (min-width: ${breakpoints.lg}px)`;
export const xl = `@media (min-width: ${breakpoints.xl}px)`;
