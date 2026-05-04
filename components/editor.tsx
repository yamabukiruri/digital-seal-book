"use client";

import { useRef } from "react";
import type Konva from "konva";
import { useStickerStore } from "@/stores/sticker-store";
import { Box } from "@/components/ui/box";
import { Stack } from "@/components/ui/stack";
import { Text } from "@/components/ui/text";
import { Button, UploadButton } from "@/components/ui/button";
import SealBookCanvas from "./seal-book-canvas";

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
  const stageRef = useRef<Konva.Stage>(null);
  const addSticker = useStickerStore((s) => s.addSticker);
  const setBackground = useStickerStore((s) => s.setBackground);
  const removeSticker = useStickerStore((s) => s.removeSticker);
  const clear = useStickerStore((s) => s.clear);
  const selectedId = useStickerStore((s) => s.selectedId);
  const select = useStickerStore((s) => s.select);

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
    const stage = stageRef.current;
    if (!stage) return;
    select(null);
    requestAnimationFrame(() => {
      const dataUrl = stage.toDataURL({ pixelRatio: 2, mimeType: "image/png" });
      const link = document.createElement("a");
      link.href = dataUrl;
      link.download = `seal-book-${Date.now()}.png`;
      link.click();
    });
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
        <Text as="h1" variant="title" tone="primary">
          Digital Seal Book
        </Text>
        <Text variant="small" tone="muted">
          画像を貼って、自分だけのシール帳を作ろう
        </Text>
      </Stack>

      <Stack direction="row" gap="sm" wrap align="center">
        <UploadButton
          accept="image/*"
          multiple
          onFiles={handleStickerUpload}
          variant="primary"
        >
          シール追加
        </UploadButton>
        <UploadButton
          accept="image/*"
          onFiles={handleBackgroundUpload}
          variant="secondary"
        >
          背景/表紙画像
        </UploadButton>
        <Button
          variant="ghost"
          onClick={() => selectedId && removeSticker(selectedId)}
          disabled={!selectedId}
        >
          選択中を削除
        </Button>
        <Button variant="ghost" onClick={clear}>
          クリア
        </Button>
        <Box className="ml-auto">
          <Button variant="accent" onClick={exportPng}>
            PNGで保存
          </Button>
        </Box>
      </Stack>

      <SealBookCanvas stageRef={stageRef} />

      <Text variant="tiny" tone="faint" align="center">
        シールはドラッグで移動・四隅で拡縮・上のハンドルで回転できます
      </Text>
    </Stack>
  );
}
