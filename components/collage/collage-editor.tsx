"use client";

import { useEffect, useRef, useState } from "react";
import { useCollageStore } from "@/stores/collage-store";
import { useExportStore } from "@/stores/export-store";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";
import { Button } from "@/components/ui/button";
import { ConfirmModal } from "@/components/ui/modal";
import CollageCanvas, { type CollageCanvasHandle } from "./collage-canvas";

const OWNER_ID = "collage";

export default function CollageEditor() {
  const canvasRef = useRef<CollageCanvasHandle>(null);
  const clear = useCollageStore((s) => s.clear);
  const stickers = useCollageStore((s) => s.stickers);
  const background = useCollageStore((s) => s.background);

  const [showClearConfirm, setShowClearConfirm] = useState(false);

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
    <Stack as="section" gap="md" className="w-full p-4 sm:p-6">
      <Stack
        as="header"
        direction="row"
        align="center"
        justify="between"
        gap="sm"
        wrap
      >
        <Stack gap="none">
          <Text as="h1" variant="title" tone="primary">
            コラージュ
          </Text>
          <Text variant="small" tone="muted">
            素材を貼って、動く一枚絵を作ろう
          </Text>
        </Stack>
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
