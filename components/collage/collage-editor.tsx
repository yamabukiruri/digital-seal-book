"use client";

import { useEffect, useRef, useState } from "react";
import { useCollageStore } from "@/stores/collage-store";
import { Box } from "@/components/ui/box";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";
import { Button, UploadButton } from "@/components/ui/button";
import { ConfirmModal } from "@/components/ui/modal";
import CollageCanvas, { type CollageCanvasHandle } from "./collage-canvas";
import CanvasSizePicker from "./canvas-size-picker";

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

export default function CollageEditor() {
  const canvasRef = useRef<CollageCanvasHandle>(null);
  const addSticker = useCollageStore((s) => s.addSticker);
  const setBackground = useCollageStore((s) => s.setBackground);
  const clear = useCollageStore((s) => s.clear);
  const stickers = useCollageStore((s) => s.stickers);
  const background = useCollageStore((s) => s.background);

  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [isExportingGif, setIsExportingGif] = useState(false);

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
    setBackground(src);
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
            コラージュ
          </Text>
          <Text variant="small" tone="muted">
            素材を貼って、動く一枚絵を作ろう
          </Text>
        </Stack>
        <Stack direction="row" gap="sm" align="center" wrap>
          <CanvasSizePicker />
          <Button variant="ghost" onClick={() => setShowClearConfirm(true)}>
            クリア
          </Button>
          <Button variant="primary" onClick={exportPng}>
            PNGで保存
          </Button>
          <Button variant="primary" onClick={exportGif} disabled={isExportingGif}>
            {isExportingGif ? "GIF生成中..." : "GIFで保存"}
          </Button>
        </Stack>
      </Stack>

      <CollageCanvas ref={canvasRef} />

      <Text variant="tiny" tone="faint" align="center">
        シールはドラッグで移動・四隅で拡縮・上のハンドルで回転。選択中のシールに動きを付けられます。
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
