"use client";

import { useEffect, useRef, useState } from "react";
import { useStickerStore } from "@/stores/sticker-store";
import { spinePalette } from "@/lib/theme";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";

export default function SpineColorPicker() {
  const spineColor = useStickerStore((s) => s.spineColor);
  const setSpineColor = useStickerStore((s) => s.setSpineColor);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [open]);

  return (
    <Box ref={containerRef} className="relative">
      <Box
        as="button"
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="背表紙の色を変える"
        aria-expanded={open}
        className="inline-flex items-center gap-2 rounded-pill bg-surface border border-surface-border text-text text-sm px-3 py-2 hover:bg-surface-muted transition-colors cursor-pointer"
      >
        <Box
          className="w-4 h-4 rounded-full border border-surface-border"
          style={{ backgroundColor: spineColor }}
        />
        <Text variant="small" tone="default">
          背表紙
        </Text>
      </Box>

      {open && (
        <Box className="absolute top-full mt-2 right-0 z-40 bg-surface border border-surface-border rounded-md shadow-card p-2 flex gap-1.5">
          {spinePalette.map((entry) => {
            const selected = entry.value === spineColor;
            return (
              <Box
                key={entry.value}
                as="button"
                type="button"
                onClick={() => {
                  setSpineColor(entry.value);
                  setOpen(false);
                }}
                aria-label={entry.name}
                title={entry.name}
                aria-pressed={selected}
                className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 cursor-pointer ${
                  selected ? "border-primary" : "border-surface-border"
                }`}
                style={{ backgroundColor: entry.value }}
              />
            );
          })}
        </Box>
      )}
    </Box>
  );
}
