"use client";

import dynamic from "next/dynamic";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";

const BookEditor = dynamic(() => import("@/components/book-editor"), {
  ssr: false,
  loading: () => (
    <Box className="flex flex-1 items-center justify-center">
      <Text variant="small" tone="faint">
        読み込み中...
      </Text>
    </Box>
  ),
});

export default function Home() {
  return (
    <Box
      as="main"
      className="flex flex-1 w-full bg-gradient-to-b from-page-bg-from to-page-bg-to"
    >
      <BookEditor />
    </Box>
  );
}
