"use client";

import { useEffect } from "react";
import dynamic from "next/dynamic";
import { theme } from "@/lib/theme";
import { md } from "@/lib/sx";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import Sidebar from "@/components/sidebar";
import { useAppStore } from "@/stores/app-store";

// 各エディタは Konva (Canvas API) を使うため SSR を切り、クライアントだけで読み込む
const BookEditor = dynamic(() => import("@/components/book/book-editor"), {
  ssr: false,
  loading: () => <EditorLoading />,
});

const CollageEditor = dynamic(() => import("@/components/collage/collage-editor"), {
  ssr: false,
  loading: () => <EditorLoading />,
});

// dynamic import 中に表示するプレースホルダ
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

// トップページ。サイドバーと、選択中モードに対応するエディタを並べる
export default function Home() {
  const mode = useAppStore((s) => s.mode);

  // 起動時に localStorage から app-store を復元する (skipHydration: true としているため明示的に呼ぶ)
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
