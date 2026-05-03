"use client";

import { useRef } from "react";
import type Konva from "konva";
import { useStickerStore } from "@/stores/stickerStore";
import SealBookCanvas from "./SealBookCanvas";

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

  const handleStickerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files ?? []);
    for (const file of files) {
      const { src, width, height } = await readImage(file);
      addSticker(src, width, height);
    }
    e.target.value = "";
  };

  const handleBackgroundUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const { src } = await readImage(file);
    setBackground(src);
    e.target.value = "";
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
    <div className="w-full flex flex-col gap-4 p-4 sm:p-6">
      <header className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <h1 className="text-xl font-semibold tracking-tight text-pink-700">
          Digital Seal Book
        </h1>
        <p className="text-xs text-zinc-500">
          画像を貼って、自分だけのシール帳を作ろう
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        <label className="cursor-pointer rounded-full bg-pink-500 hover:bg-pink-600 text-white text-sm px-4 py-2 transition">
          シール追加
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleStickerUpload}
          />
        </label>
        <label className="cursor-pointer rounded-full bg-white border border-pink-300 hover:bg-pink-50 text-pink-600 text-sm px-4 py-2 transition">
          背景/表紙画像
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleBackgroundUpload}
          />
        </label>
        <button
          type="button"
          onClick={() => selectedId && removeSticker(selectedId)}
          disabled={!selectedId}
          className="rounded-full bg-white border border-zinc-300 hover:bg-zinc-50 text-zinc-700 text-sm px-4 py-2 transition disabled:opacity-40 disabled:cursor-not-allowed"
        >
          選択中を削除
        </button>
        <button
          type="button"
          onClick={clear}
          className="rounded-full bg-white border border-zinc-300 hover:bg-zinc-50 text-zinc-700 text-sm px-4 py-2 transition"
        >
          クリア
        </button>
        <button
          type="button"
          onClick={exportPng}
          className="ml-auto rounded-full bg-zinc-900 hover:bg-zinc-800 text-white text-sm px-4 py-2 transition"
        >
          PNGで保存
        </button>
      </div>

      <SealBookCanvas stageRef={stageRef} />

      <p className="text-xs text-zinc-400 text-center">
        シールはドラッグで移動・四隅で拡縮・上のハンドルで回転できます
      </p>
    </div>
  );
}
