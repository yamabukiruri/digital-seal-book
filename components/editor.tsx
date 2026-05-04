"use client";

import { useEffect, useRef, useState } from "react";
import { useStickerStore } from "@/stores/sticker-store";
import { Box } from "@/components/ui/box";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";
import { Button, UploadButton } from "@/components/ui/button";
import { ConfirmModal } from "@/components/ui/modal";
import SealBookCanvas, { type SealBookCanvasHandle } from "./seal-book-canvas";
import SpineColorPicker from "./spine-color-picker";

const readImage = (file: File): Promise<{ src: string; width: number; height: number }> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => {
      const src = reader.result as string;
      const img = new Image();
      img.onload = () => resolve({ src, width: img.naturalWidth, height: img.naturalHeight });
      img.onerror = reject;
      img.src = src;
    };
    reader.readAsDataURL(file);
  });

export default function Editor() {
  const canvasRef = useRef<SealBookCanvasHandle>(null);
  const addSticker = useStickerStore((s) => s.addSticker);
  const setBackgroundForCurrentPage = useStickerStore((s) => s.setBackgroundForCurrentPage);
  const clear = useStickerStore((s) => s.clear);
  const stickers = useStickerStore((s) => s.stickers);
  const backgrounds = useStickerStore((s) => s.backgrounds);

  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [isExportingGif, setIsExportingGif] = useState(false);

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

  const handleStickerUpload = async (files: File[]) => {
    for (const file of files) {
      const { src, width, height } = await readImage(file);
      addSticker(src, width, height);
    }
  };

  const handleBackgroundUpload = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    const { src } = await readImage(file);
    setBackgroundForCurrentPage(src);
  };

  const exportPng = () => {
    canvasRef.current?.exportPng();
  };

  const exportGif = async () => {
    if (isExportingGif) return;
    setIsExportingGif(true);
    try {
      await canvasRef.current?.exportGif();
    } catch (err) {
      console.error(err);
      alert("GIFの生成に失敗しました");
    } finally {
      setIsExportingGif(false);
    }
  };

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
        <Stack direction="row" gap="sm" align="center" wrap>
          <SpineColorPicker />
          <Button variant="ghost" onClick={() => setShowClearConfirm(true)}>
            クリア
          </Button>
          <Button variant="primary" onClick={exportPng}>
            このページをPNG保存
          </Button>
          <Button variant="primary" onClick={exportGif} disabled={isExportingGif}>
            {isExportingGif ? "GIF生成中..." : "GIFで保存"}
          </Button>
        </Stack>
      </Stack>

      <SealBookCanvas ref={canvasRef} />

      <Text variant="tiny" tone="faint" align="center">
        左右の矢印でページを切り替え。表表紙・見開き・裏表紙それぞれにシールと背景を設定できます。
      </Text>

      <Box className="fixed bottom-6 right-6 z-30 flex flex-col items-end gap-2">
        <UploadButton
          accept="image/*"
          multiple
          onFiles={handleStickerUpload}
          variant="primary"
        >
          シールを追加
        </UploadButton>
        <UploadButton
          accept="image/*"
          onFiles={handleBackgroundUpload}
          variant="secondary"
        >
          背景を変える
        </UploadButton>
      </Box>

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
