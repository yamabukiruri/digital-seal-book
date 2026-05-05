"use client";

import { useEffect, useRef, useState } from "react";
import { useCollageStore } from "@/stores/collage-store";
import {
  CANVAS_MAX_SIZE,
  CANVAS_MIN_SIZE,
  CANVAS_PRESETS,
  type CanvasPreset,
  type CanvasSize,
} from "@/stores/collage-store";
import { Box } from "@/components/ui/box";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";
import { Input } from "@/components/ui/input";

const PRESET_ORDER: Exclude<CanvasPreset, "custom">[] = [
  "square",
  "portrait",
  "landscape",
];

const clamp = (value: number) =>
  Math.max(CANVAS_MIN_SIZE, Math.min(CANVAS_MAX_SIZE, Math.round(value)));

export default function CanvasSizePicker() {
  const canvasSize = useCollageStore((s) => s.canvasSize);
  const setCanvasSize = useCollageStore((s) => s.setCanvasSize);
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const [customWidth, setCustomWidth] = useState(canvasSize.width);
  const [customHeight, setCustomHeight] = useState(canvasSize.height);

  useEffect(() => {
    setCustomWidth(canvasSize.width);
    setCustomHeight(canvasSize.height);
  }, [canvasSize.width, canvasSize.height]);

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

  const applyPreset = (preset: Exclude<CanvasPreset, "custom">) => {
    const dim = CANVAS_PRESETS[preset];
    setCanvasSize({ preset, width: dim.width, height: dim.height });
    setOpen(false);
  };

  const applyCustom = () => {
    const next: CanvasSize = {
      preset: "custom",
      width: clamp(customWidth),
      height: clamp(customHeight),
    };
    setCanvasSize(next);
  };

  const presetLabel =
    canvasSize.preset === "custom"
      ? `カスタム ${canvasSize.width}×${canvasSize.height}`
      : CANVAS_PRESETS[canvasSize.preset].label;

  return (
    <Box ref={containerRef} className="relative">
      <Box
        as="button"
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="キャンバスサイズを変える"
        aria-expanded={open}
        className="inline-flex items-center gap-2 rounded-pill bg-surface border border-surface-border text-text text-sm px-3 py-2 hover:bg-surface-muted transition-colors cursor-pointer"
      >
        <Text variant="small" tone="default">
          サイズ: {presetLabel}
        </Text>
      </Box>

      {open && (
        <Box className="absolute top-full mt-2 right-0 z-40 bg-surface border border-surface-border rounded-md shadow-card p-3 min-w-[220px]">
          <Stack gap="xs">
            {PRESET_ORDER.map((preset) => {
              const dim = CANVAS_PRESETS[preset];
              const active =
                canvasSize.preset === preset &&
                canvasSize.width === dim.width &&
                canvasSize.height === dim.height;
              return (
                <Box
                  key={preset}
                  as="button"
                  type="button"
                  onClick={() => applyPreset(preset)}
                  aria-pressed={active}
                  className={`w-full text-left px-3 py-2 rounded-sm text-sm cursor-pointer transition-colors ${
                    active
                      ? "bg-primary text-surface"
                      : "text-text hover:bg-surface-muted"
                  }`}
                >
                  {dim.label} ({dim.width}×{dim.height})
                </Box>
              );
            })}
          </Stack>
          <Box className="border-t border-surface-border mt-2 pt-2">
            <Text variant="small" tone="muted">
              カスタム
            </Text>
            <Stack direction="row" gap="xs" align="center" className="mt-1">
              <Input
                type="number"
                min={CANVAS_MIN_SIZE}
                max={CANVAS_MAX_SIZE}
                value={customWidth}
                onChange={(e) => setCustomWidth(Number(e.target.value))}
                className="w-20"
                aria-label="幅"
              />
              <Text variant="small" tone="muted">
                ×
              </Text>
              <Input
                type="number"
                min={CANVAS_MIN_SIZE}
                max={CANVAS_MAX_SIZE}
                value={customHeight}
                onChange={(e) => setCustomHeight(Number(e.target.value))}
                className="w-20"
                aria-label="高さ"
              />
              <Box
                as="button"
                type="button"
                onClick={applyCustom}
                className="px-3 py-1 rounded-pill bg-primary text-surface text-sm hover:bg-primary-hover cursor-pointer"
              >
                適用
              </Box>
            </Stack>
          </Box>
        </Box>
      )}
    </Box>
  );
}
