"use client";

import { motionLongLabel, motionShortLabel } from "@/lib/motion";
import type { Motion, Sticker } from "@/lib/types";
import { theme } from "@/lib/theme";
import type { Sx } from "@/lib/sx";
import { Box } from "@/components/ui/box";

type Props = {
  sticker: Sticker | null;
  scale: number;
  onSetMotion: (id: string, motion: Motion) => void;
};

// 表示順 (UI のボタン並び)
const MOTIONS: Motion[] = ["none", "wobble", "float", "pulse"];

// モーション選択ボタン 1 個ぶんのスタイル。選択中は反転色にする
const itemSx = (active: boolean): Sx => ({
  width: "1.75rem",
  height: "1.75rem",
  borderRadius: theme.radii.pill,
  fontSize: "0.75rem",
  fontWeight: 500,
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  transition: "background-color 150ms, color 150ms",
  cursor: "pointer",
  backgroundColor: active ? theme.colors.primary : theme.colors.surface,
  color: active ? theme.colors.surface : theme.colors.text,
  "&:hover": active ? undefined : { backgroundColor: theme.colors.surfaceMuted },
});

// 選択中シールの直下に出るモーション選択 (無/揺/浮/鼓) のピル型ツールバー
export default function StickerMotionOverlay({ sticker, scale, onSetMotion }: Props) {
  if (!sticker) return null;

  // シール下辺の中央にツールバーを配置するための座標
  const left = (sticker.x + sticker.width / 2) * scale;
  const top = (sticker.y + sticker.height) * scale;

  return (
    <Box
      sx={{
        position: "absolute",
        transform: "translateX(-50%)",
        marginTop: "0.5rem",
        display: "flex",
        gap: "0.25rem",
        backgroundColor: theme.colors.surface,
        border: `1px solid ${theme.colors.surfaceBorder}`,
        borderRadius: theme.radii.pill,
        boxShadow: theme.shadows.soft,
        padding: "0.25rem",
        zIndex: 10,
        left,
        top,
      }}
    >
      {MOTIONS.map((m) => {
        const active = sticker.motion === m;
        return (
          <Box
            key={m}
            as="button"
            type="button"
            aria-label={motionLongLabel[m]}
            aria-pressed={active}
            title={motionLongLabel[m]}
            onClick={(e: React.MouseEvent) => {
              e.stopPropagation();
              onSetMotion(sticker.id, m);
            }}
            sx={itemSx(active)}
          >
            {motionShortLabel[m]}
          </Box>
        );
      })}
    </Box>
  );
}
