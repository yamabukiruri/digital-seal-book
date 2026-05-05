"use client";

import type { AppMode } from "@/stores/app-store";
import { useAppStore } from "@/stores/app-store";
import { Box } from "@/components/ui/box";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";

const TABS: { mode: AppMode; label: string }[] = [
  { mode: "book", label: "本" },
  { mode: "collage", label: "コラージュ" },
];

export default function Navbar() {
  const mode = useAppStore((s) => s.mode);
  const setMode = useAppStore((s) => s.setMode);

  return (
    <Box
      as="nav"
      className="w-full border-b border-surface-border bg-surface px-4 sm:px-6 py-3"
    >
      <Stack direction="row" align="center" justify="between" gap="md">
        <Text as="span" variant="title" tone="primary">
          Digital Seal Book
        </Text>

        <Stack
          as="ul"
          direction="row"
          gap="xs"
          align="center"
          className="bg-surface-muted rounded-pill p-1"
        >
          {TABS.map((tab) => {
            const active = mode === tab.mode;
            return (
              <Box as="li" key={tab.mode} className="list-none">
                <Box
                  as="button"
                  type="button"
                  onClick={() => setMode(tab.mode)}
                  aria-pressed={active}
                  className={`px-4 py-1.5 rounded-pill text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? "bg-primary text-surface shadow-soft"
                      : "text-text-muted hover:text-text"
                  }`}
                >
                  {tab.label}
                </Box>
              </Box>
            );
          })}
        </Stack>

        <Box className="w-24" aria-hidden />
      </Stack>
    </Box>
  );
}
