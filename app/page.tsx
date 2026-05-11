"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { theme } from "@/lib/theme";
import { md } from "@/lib/sx";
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
    <Box
      sx={{
        display: "flex",
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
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
    <Box
      sx={{
        display: "flex",
        flexDirection: "row",
        alignItems: "flex-start",
        flex: 1,
        width: "100%",
        minHeight: "100vh",
        background: `linear-gradient(to bottom, ${theme.colors.pageBgFrom}, ${theme.colors.pageBgTo})`,
      }}
    >
      <Sidebar />
      <Box
        as="main"
        sx={{
          flex: 1,
          minWidth: 0,
          marginLeft: "3rem",
          [md]: { marginLeft: "14rem" },
        }}
      >
        {mode === "book" ? <BookEditor /> : <CollageEditor />}
      </Box>
    </Box>
  );
}
