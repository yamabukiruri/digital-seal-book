"use client";

import { useStickerStore } from "@/stores/sticker-store";
import { Box } from "@/components/ui/box";

type Props = {
  scale: number;
  page: number;
};

export default function StickerDeleteOverlay({ scale, page }: Props) {
  const stickers = useStickerStore((s) => s.stickers);
  const selectedId = useStickerStore((s) => s.selectedId);
  const removeSticker = useStickerStore((s) => s.removeSticker);

  const sticker = stickers.find((s) => s.id === selectedId && s.page === page);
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
        removeSticker(sticker.id);
      }}
      aria-label="シールを削除"
      className="absolute -translate-x-1/2 -translate-y-1/2 rounded-pill bg-danger text-surface text-xs font-bold w-6 h-6 flex items-center justify-center shadow-soft hover:bg-danger-hover transition-colors cursor-pointer z-10"
      style={{ left: topRightX * scale, top: topRightY * scale }}
    >
      ×
    </Box>
  );
}
