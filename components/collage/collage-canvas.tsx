"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { Stage, Layer, Rect, Image as KonvaImage } from "react-konva";
import useImage from "use-image";
import type Konva from "konva";
import { useCollageStore } from "@/stores/collage-store";
import { theme } from "@/lib/theme";
import { generatePageSlideshowGif } from "@/lib/gif";
import { Box } from "@/components/ui/box";
import StickerImage from "../sticker-image";
import StickerDeleteOverlay from "../sticker-delete-overlay";
import StickerMotionOverlay from "../sticker-motion-overlay";

// GIF エクスポート時、モーションが無いシールしか無い場合の静止画表示時間 (ms)
const STATIC_HOLD_MS = 2000;

export interface CollageCanvasHandle {
  exportPng: () => void;
  exportGif: () => Promise<void>;
}

// Blob を <a download> 経由でユーザーにダウンロードさせる
const triggerDownload = (blob: Blob, filename: string) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
};

// キャンバスの背景画像。短辺を合わせて中央寄せ (cover 相当) で描画する
function CanvasBackground({
  src,
  width,
  height,
}: {
  src: string;
  width: number;
  height: number;
}) {
  const [img] = useImage(src, "anonymous");
  if (!img) return null;
  const ratio = Math.max(width / img.width, height / img.height);
  const w = img.width * ratio;
  const h = img.height * ratio;
  return (
    <KonvaImage
      image={img}
      x={(width - w) / 2}
      y={(height - h) / 2}
      width={w}
      height={h}
      listening={false}
    />
  );
}

// コラージュキャンバス本体。1 枚絵を作るための Stage と、選択中シールのオーバーレイ群
// 親に exportPng / exportGif を ref 経由で公開する
const CollageCanvas = forwardRef<CollageCanvasHandle>((_, ref) => {
  const canvasSize = useCollageStore((s) => s.canvasSize);
  const stickers = useCollageStore((s) => s.stickers);
  const selectedId = useCollageStore((s) => s.selectedId);
  const select = useCollageStore((s) => s.select);
  const updateSticker = useCollageStore((s) => s.updateSticker);
  const removeSticker = useCollageStore((s) => s.removeSticker);
  const setStickerMotion = useCollageStore((s) => s.setStickerMotion);
  const background = useCollageStore((s) => s.background);

  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<Konva.Stage>(null);
  const [scale, setScale] = useState(1);

  // 用紙外 (サイドバー・余白) をクリックしても選択を解除する
  // Stage の onMouseDown は用紙の中しか拾えないため、document に追加で張る
  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node | null;
      const wrapper = wrapperRef.current;
      if (!target || !wrapper) return;
      if (wrapper.contains(target)) return;
      select(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [select]);

  // コンテナ幅の変化に追従して Stage の表示倍率を更新する (最大 1)
  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const next = Math.min(el.clientWidth / canvasSize.width, 1);
      setScale(next);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, [canvasSize.width]);

  // scale 変更や canvasSize 変更を Konva Stage 側に反映する
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    stage.scale({ x: scale, y: scale });
    stage.width(canvasSize.width * scale);
    stage.height(canvasSize.height * scale);
  }, [scale, canvasSize.width, canvasSize.height]);

  // 親にエクスポート関数 (PNG / GIF) を公開する
  useImperativeHandle(
    ref,
    () => ({
      // 現在のキャンバスを 2 倍解像度で PNG ダウンロードする (Transformer を消すため一旦選択解除)
      exportPng: () => {
        const stage = stageRef.current;
        if (!stage) return;
        select(null);
        requestAnimationFrame(() => {
          const dataUrl = stage.toDataURL({
            pixelRatio: 2 / Math.max(scale, 0.01),
            mimeType: "image/png",
          });
          const link = document.createElement("a");
          link.href = dataUrl;
          link.download = `collage-${Date.now()}.png`;
          link.click();
        });
      },
      // モーション付きシールを 1 サイクルぶんアニメーション化した GIF をダウンロードする
      exportGif: async () => {
        const stage = stageRef.current;
        if (!stage) return;
        select(null);
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => resolve()),
        );
        const allStickers = useCollageStore.getState().stickers;
        const animated = allStickers.filter((s) => s.motion !== "none");
        const blob = await generatePageSlideshowGif(
          [
            {
              stage,
              pageWidth: canvasSize.width,
              pageHeight: canvasSize.height,
              delayMs: STATIC_HOLD_MS,
              animatedStickers: animated,
            },
          ],
          scale,
          { width: canvasSize.width, height: canvasSize.height },
        );
        triggerDownload(blob, `collage-${Date.now()}.gif`);
      },
    }),
    [scale, select, canvasSize.width, canvasSize.height],
  );

  // 用紙 (Stage) の余白部分をクリックしたらシール選択を解除する
  const handleClick = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    if (e.target === e.target.getStage()) {
      select(null);
    }
  };

  const selectedSticker = stickers.find((s) => s.id === selectedId) ?? null;

  return (
    <Box
      ref={containerRef}
      sx={{
        width: "100%",
        marginLeft: "auto",
        marginRight: "auto",
        maxWidth: canvasSize.width,
      }}
    >
      <Box
        ref={wrapperRef}
        sx={{
          position: "relative",
          marginLeft: "auto",
          marginRight: "auto",
          width: canvasSize.width * scale,
          height: canvasSize.height * scale,
        }}
      >
        <Box
          sx={{
            borderRadius: theme.radii.md,
            overflow: "hidden",
            border: `1px solid ${theme.colors.canvasBorder}`,
            boxShadow: theme.shadows.card,
          }}
        >
          <Stage
            ref={stageRef}
            width={canvasSize.width}
            height={canvasSize.height}
            onMouseDown={handleClick}
            onTouchStart={handleClick}
          >
            <Layer listening={false}>
              <Rect
                x={0}
                y={0}
                width={canvasSize.width}
                height={canvasSize.height}
                fill={theme.colors.canvasPaper}
              />
              {background && (
                <CanvasBackground
                  src={background}
                  width={canvasSize.width}
                  height={canvasSize.height}
                />
              )}
            </Layer>
            <Layer>
              {stickers.map((sticker) => (
                <StickerImage
                  key={sticker.id}
                  sticker={sticker}
                  isSelected={sticker.id === selectedId}
                  onSelect={() => select(sticker.id)}
                  onChange={(patch) => updateSticker(sticker.id, patch)}
                />
              ))}
            </Layer>
          </Stage>
        </Box>
        <StickerDeleteOverlay
          sticker={selectedSticker}
          scale={scale}
          onRemove={removeSticker}
        />
        <StickerMotionOverlay
          sticker={selectedSticker}
          scale={scale}
          onSetMotion={setStickerMotion}
        />
      </Box>
    </Box>
  );
});

CollageCanvas.displayName = "CollageCanvas";

export default CollageCanvas;
