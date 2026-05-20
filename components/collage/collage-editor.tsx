"use client";

import { useEffect, useRef, useState } from "react";
import { useCollageStore } from "@/stores/collage-store";
import { useExportStore } from "@/stores/export-store";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";
import { Button } from "@/components/ui/button";
import { ConfirmModal } from "@/components/ui/modal";
import { sm } from "@/lib/sx";
import CollageCanvas, { type CollageCanvasHandle } from "./collage-canvas";
import FormatTitle from "@/components/format-title";

// export-store にエクスポータを登録するときの識別子 (フォーマット切替時に正しく解除するため)
const OWNER_ID = "collage";

// コラージュモードのページ全体。タイトル / クリアボタン / Canvas / 注釈 / クリア確認ダイアログ
export default function CollageEditor() {
  const canvasRef = useRef<CollageCanvasHandle>(null);
  const clear = useCollageStore((s) => s.clear);
  const stickers = useCollageStore((s) => s.stickers);
  const background = useCollageStore((s) => s.background);

  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // 編集中の内容があるときだけページ離脱を確認する (開発時は邪魔なのでオフ)
  useEffect(() => {
    if (process.env.NODE_ENV === "development") return;
    const hasContent = stickers.length > 0 || background !== null;
    if (!hasContent) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [stickers, background]);

  // サイドバーから呼ばれる PNG / GIF エクスポータを export-store に登録する
  useEffect(() => {
    const png = () => {
      canvasRef.current?.exportPng();
    };
    const gif = async () => {
      const store = useExportStore.getState();
      if (store.isExportingGif) return;
      store.setIsExportingGif(true);
      try {
        await canvasRef.current?.exportGif();
      } catch (err) {
        console.error(err);
        alert("GIFの生成に失敗しました");
      } finally {
        useExportStore.getState().setIsExportingGif(false);
      }
    };
    useExportStore.getState().registerExporters(OWNER_ID, png, gif);
    return () => useExportStore.getState().unregisterExporters(OWNER_ID);
  }, []);

  return (
    <Stack
      as="section"
      gap="md"
      sx={{ width: "100%", padding: "1rem", [sm]: { padding: "1.5rem" } }}
    >
      <Stack
        as="header"
        direction="row"
        align="center"
        justify="between"
        gap="sm"
        wrap
      >
        <FormatTitle />
        <Button variant="ghost" onClick={() => setShowClearConfirm(true)}>
          クリア
        </Button>
      </Stack>

      <CollageCanvas ref={canvasRef} />

      <Text variant="tiny" tone="faint" align="center">
        シールはドラッグで移動・四隅で拡縮・上のハンドルで回転。選択中のシールに動きを付けられます。
      </Text>

      <ConfirmModal
        open={showClearConfirm}
        title="コラージュをクリアしますか?"
        description="貼ったシール、背景がすべて削除されます。この操作は元に戻せません。"
        confirmLabel="クリア"
        cancelLabel="キャンセル"
        destructive
        onConfirm={() => {
          clear();
          setShowClearConfirm(false);
        }}
        onCancel={() => setShowClearConfirm(false)}
      />
    </Stack>
  );
}
