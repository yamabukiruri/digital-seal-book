"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useAppStore, type AppMode } from "@/stores/app-store";
import { Box } from "@/components/ui/box";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";

const TITLES: Record<AppMode, string> = {
  book: "Digital Seal Book",
  collage: "コラージュ",
};

const SUBTITLES: Record<AppMode, string> = {
  book: "画像を貼って、自分だけのシール帳を作ろう",
  collage: "素材を貼って、動く一枚絵を作ろう",
};

const MENU_LABELS: Record<AppMode, string> = {
  book: "本",
  collage: "コラージュ",
};

const FORMATS: AppMode[] = ["book", "collage"];

export default function FormatTitle() {
  const mode = useAppStore((s) => s.mode);
  const setMode = useAppStore((s) => s.setMode);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  return (
    <Box ref={ref} className="relative">
      <Stack gap="none">
        <Box
          as="button"
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="フォーマットを変える"
          className="inline-flex items-center gap-1.5 cursor-pointer hover:opacity-80 transition-opacity self-start"
        >
          <Text as="h1" variant="title" tone="primary">
            {TITLES[mode]}
          </Text>
          <ChevronDown size={18} className="text-primary-text" />
        </Box>
        <Text variant="small" tone="muted">
          {SUBTITLES[mode]}
        </Text>
      </Stack>

      {open && (
        <Box className="absolute top-full mt-2 left-0 z-40 bg-surface border border-surface-border rounded-md shadow-card p-2 min-w-[160px]">
          <Stack gap="xs">
            <Text variant="small" tone="muted" className="px-3">
              フォーマット
            </Text>
            {FORMATS.map((f) => {
              const active = mode === f;
              return (
                <Box
                  key={f}
                  as="button"
                  type="button"
                  onClick={() => {
                    setMode(f);
                    setOpen(false);
                  }}
                  aria-pressed={active}
                  className={`w-full text-left px-3 py-2 rounded-sm text-sm cursor-pointer transition-colors ${
                    active
                      ? "bg-primary text-surface"
                      : "text-text hover:bg-surface-muted"
                  }`}
                >
                  {MENU_LABELS[f]}
                </Box>
              );
            })}
          </Stack>
        </Box>
      )}
    </Box>
  );
}
