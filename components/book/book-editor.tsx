"use client";

import { useEffect, useRef, useState } from "react";
import { useBookStore } from "@/stores/book-store";
import { useExportStore } from "@/stores/export-store";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";
import { Button } from "@/components/ui/button";
import { ConfirmModal } from "@/components/ui/modal";
import SealBookCanvas, { type SealBookCanvasHandle } from "./seal-book-canvas";

const OWNER_ID = "book";

export default function BookEditor() {
  const canvasRef = useRef<SealBookCanvasHandle>(null);
  const clear = useBookStore((s) => s.clear);
  const stickers = useBookStore((s) => s.stickers);
  const backgrounds = useBookStore((s) => s.backgrounds);

  const [showClearConfirm, setShowClearConfirm] = useState(false);

  useEffect(() => {
    if (process.env.NODE_ENV === "development") return;
    const hasContent = stickers.length > 0 || backgrounds.some((b) => b !== null);
    if (!hasContent) return;
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [stickers, backgrounds]);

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
            Digital Seal Book
          </Text>
          <Text variant="small" tone="muted">
            画像を貼って、自分だけのシール帳を作ろう
          </Text>
        </Stack>
        <Button variant="ghost" onClick={() => setShowClearConfirm(true)}>
          クリア
        </Button>
      </Stack>

      <SealBookCanvas ref={canvasRef} />

      <Text variant="tiny" tone="faint" align="center">
        左右の矢印でページを切り替え。表表紙・見開き・裏表紙それぞれにシールと背景を設定できます。
      </Text>

      <ConfirmModal
        open={showClearConfirm}
        title="シール帳をクリアしますか?"
        description="貼ったシール、各ページの背景がすべて削除されます。この操作は元に戻せません。"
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
