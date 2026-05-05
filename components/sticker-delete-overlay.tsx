"use client";

import type { Sticker } from "@/lib/types";
import { Box } from "@/components/ui/box";

type Props = {
  sticker: Sticker | null;
  scale: number;
  onRemove: (id: string) => void;
};

export default function StickerDeleteOverlay({ sticker, scale, onRemove }: Props) {
  if (!sticker) return null;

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
      className="absolute -translate-x-1/2 -translate-y-1/2 rounded-pill bg-danger text-surface text-xs font-bold w-6 h-6 flex items-center justify-center shadow-soft hover:bg-danger-hover transition-colors cursor-pointer z-10"
      style={{ left: topRightX * scale, top: topRightY * scale }}
    >
      ×
    </Box>
  );
}
