"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { Box } from "@/components/ui/box";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";
import Navbar from "@/components/navbar";
import { useAppStore } from "@/stores/app-store";

const BookEditor = dynamic(() => import("@/components/book/book-editor"), {
  ssr: false,
  loading: () => <EditorLoading />,
});

function EditorLoading() {
  return (
    <Box className="flex flex-1 items-center justify-center">
      <Text variant="small" tone="faint">
        読み込み中...
      </Text>
    </Box>
  );
}

function CollagePlaceholder() {
  return (
    <Stack
      gap="sm"
      align="center"
      justify="center"
      className="flex-1 p-8 text-center"
    >
      <Text variant="title" tone="muted">
        コラージュモードは準備中です
      </Text>
      <Text variant="small" tone="faint">
        まもなく追加されます
      </Text>
    </Stack>
  );
}

export default function Home() {
  const mode = useAppStore((s) => s.mode);

  useEffect(() => {
    useAppStore.persist.rehydrate();
  }, []);

  return (
    <Box className="flex flex-col flex-1 w-full">
      <Navbar />
      <Box
        as="main"
        className="flex flex-1 w-full bg-gradient-to-b from-page-bg-from to-page-bg-to"
      >
        {mode === "book" ? <BookEditor /> : <CollagePlaceholder />}
      </Box>
    </Box>
  );
}
