import type { CSSObject } from "@emotion/serialize";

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
