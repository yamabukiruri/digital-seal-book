"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import Sidebar from "@/components/sidebar";
import { useAppStore } from "@/stores/app-store";

const BookEditor = dynamic(() => import("@/components/book/book-editor"), {
  ssr: false,
  loading: () => <EditorLoading />,
});

const CollageEditor = dynamic(() => import("@/components/collage/collage-editor"), {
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

export default function Home() {
  const mode = useAppStore((s) => s.mode);

  useEffect(() => {
    useAppStore.persist.rehydrate();
  }, []);

  return (
    <Box className="flex flex-row items-start flex-1 w-full min-h-screen bg-gradient-to-b from-page-bg-from to-page-bg-to">
      <Sidebar />
      <Box as="main" className="flex-1 min-w-0 ml-12 md:ml-56">
        {mode === "book" ? <BookEditor /> : <CollageEditor />}
      </Box>
    </Box>
  );
}
