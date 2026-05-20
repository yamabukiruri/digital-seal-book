"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { useAppStore, type AppMode } from "@/stores/app-store";
import { theme } from "@/lib/theme";
import type { Sx } from "@/lib/sx";
import { Box } from "@/components/ui/box";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";

// 各モードでヘッダに表示するタイトル / サブタイトル / メニュー上のラベル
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

const triggerSx: Sx = {
  display: "inline-flex",
  alignItems: "center",
  gap: "0.375rem",
  cursor: "pointer",
  transition: "opacity 150ms",
  alignSelf: "flex-start",
  "&:hover": { opacity: 0.8 },
};

const popoverSx: Sx = {
  position: "absolute",
  top: "100%",
  left: 0,
  marginTop: "0.5rem",
  zIndex: 40,
  backgroundColor: theme.colors.surface,
  border: `1px solid ${theme.colors.surfaceBorder}`,
  borderRadius: theme.radii.md,
  boxShadow: theme.shadows.card,
  padding: "0.5rem",
  minWidth: "160px",
};

const formatItemSx = (active: boolean): Sx => ({
  width: "100%",
  textAlign: "left",
  paddingLeft: "0.75rem",
  paddingRight: "0.75rem",
  paddingTop: "0.5rem",
  paddingBottom: "0.5rem",
  borderRadius: theme.radii.sm,
  fontSize: "0.875rem",
  cursor: "pointer",
  transition: "background-color 150ms, color 150ms",
  backgroundColor: active ? theme.colors.primary : "transparent",
  color: active ? theme.colors.surface : theme.colors.text,
  "&:hover": {
    backgroundColor: active
      ? theme.colors.primary
      : theme.colors.surfaceMuted,
  },
});

// ヘッダのタイトル兼フォーマット切替メニュー。クリックでポップオーバーを開く
export default function FormatTitle() {
  const mode = useAppStore((s) => s.mode);
  const setMode = useAppStore((s) => s.setMode);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // ポップオーバー外をクリックしたら閉じる
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  return (
    <Box ref={ref} sx={{ position: "relative" }}>
      <Stack gap="none">
        <Box
          as="button"
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label="フォーマットを変える"
          sx={triggerSx}
        >
          <Text as="h1" variant="title" tone="primary">
            {TITLES[mode]}
          </Text>
          <ChevronDown size={18} style={{ color: theme.colors.primaryText }} />
        </Box>
        <Text variant="small" tone="muted">
          {SUBTITLES[mode]}
        </Text>
      </Stack>

      {open && (
        <Box sx={popoverSx}>
          <Stack gap="xs">
            <Text variant="small" tone="muted" sx={{ paddingLeft: "0.75rem", paddingRight: "0.75rem" }}>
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
                  sx={formatItemSx(active)}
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
