"use client";

import type { Sticker } from "@/lib/types";
import { theme } from "@/lib/theme";
import { Box } from "@/components/ui/box";

type Props = {
  sticker: Sticker | null;
  scale: number;
  onRemove: (id: string) => void;
};

// 選択中シールの右上に被さる削除ボタン (HTML オーバーレイ)
// Konva 内ではなく DOM 上に置くことで通常のマウスホバーや tap target が効くようにしている
export default function StickerDeleteOverlay({ sticker, scale, onRemove }: Props) {
  if (!sticker) return null;

  // シールの回転を考慮して、シール本体の「右上」の座標を計算する
  const radians = (sticker.rotation * Math.PI) / 180;
  const topRightX = sticker.x + sticker.width * Math.cos(radians);
  const topRightY = sticker.y + sticker.width * Math.sin(radians);

  return (
    <Box
      as="button"
      type="button"
      onClick={(e: React.MouseEvent) => {
        e.stopPropagation();
        onRemove(sticker.id);
      }}
      aria-label="シールを削除"
      sx={{
        position: "absolute",
        transform: "translate(-50%, -50%)",
        left: topRightX * scale,
        top: topRightY * scale,
        borderRadius: theme.radii.pill,
        backgroundColor: theme.colors.danger,
        color: theme.colors.surface,
        fontSize: "0.75rem",
        fontWeight: 700,
        width: "1.5rem",
        height: "1.5rem",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        boxShadow: theme.shadows.soft,
        transition: "background-color 150ms",
        cursor: "pointer",
        zIndex: 10,
        "&:hover": { backgroundColor: theme.colors.dangerHover },
      }}
    >
      ×
    </Box>
  );
}
