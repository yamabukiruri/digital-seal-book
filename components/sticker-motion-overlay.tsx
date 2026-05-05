"use client";

import { useStickerStore } from "@/stores/sticker-store";
import { motionLongLabel, motionShortLabel } from "@/lib/motion";
import type { Motion } from "@/lib/types";
import { Box } from "@/components/ui/box";

type Props = {
  scale: number;
  page: number;
};

const MOTIONS: Motion[] = ["none", "wobble", "float", "pulse"];

export default function StickerMotionOverlay({ scale, page }: Props) {
  const stickers = useStickerStore((s) => s.stickers);
  const selectedId = useStickerStore((s) => s.selectedId);
  const setStickerMotion = useStickerStore((s) => s.setStickerMotion);

  const sticker = stickers.find((s) => s.id === selectedId && s.page === page);
  if (!sticker) return null;

  const left = (sticker.x + sticker.width / 2) * scale;
  const top = (sticker.y + sticker.height) * scale;

  return (
    <Box
      className="absolute -translate-x-1/2 mt-2 flex gap-1 bg-surface border border-surface-border rounded-pill shadow-soft p-1 z-10"
      style={{ left, top }}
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
              setStickerMotion(sticker.id, m);
            }}
            className={`w-7 h-7 rounded-pill text-xs font-medium flex items-center justify-center transition-colors cursor-pointer ${
              active
                ? "bg-primary text-surface"
                : "bg-surface text-text hover:bg-surface-muted"
            }`}
          >
            {motionShortLabel[m]}
          </Box>
        );
      })}
    </Box>
  );
}
