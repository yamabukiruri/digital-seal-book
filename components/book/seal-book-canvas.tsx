"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { Stage, Layer, Rect, Line, Image as KonvaImage } from "react-konva";
import useImage from "use-image";
import type Konva from "konva";
import { useBookStore } from "@/stores/book-store";
import {
  COVER_HEIGHT,
  COVER_WIDTH,
  PAGE_BACK,
  PAGE_FRONT,
  PAGE_SPREAD,
  SPINE_WIDTH,
  STAGE_HEIGHT,
  STAGE_WIDTH,
  pageDimensions,
} from "@/lib/types";
import { theme } from "@/lib/theme";
import type { Sx } from "@/lib/sx";
import { Box } from "@/components/ui/box";
import { Text } from "@/components/ui/text";
import { generatePageSlideshowGif } from "@/lib/gif";
import StickerImage from "../sticker-image";
import StickerDeleteOverlay from "../sticker-delete-overlay";
import StickerMotionOverlay from "../sticker-motion-overlay";

// 左右の矢印ボタンぶんだけキャンバスを縮めるための余白 (px)
const ARROW_RESERVE = 96;

// GIF スライドショーで各ページを表示する時間 (ms)
const FRONT_DELAY_MS = 2000;
const SPREAD_DELAY_MS = 3000;
const BACK_DELAY_MS = 2000;

export interface SealBookCanvasHandle {
  exportPng: () => void;
  exportGif: () => Promise<void>;
}

// ページ背景画像。短辺をページに合わせて中央寄せ (cover 相当) で描画する
function PageBackground({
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

// 1 ページぶんの Konva Stage (背景レイヤ + シールレイヤ + 必要なら背表紙レイヤ)
function PageStage({
  page,
  scale,
  stageRef,
  isActive,
}: {
  page: number;
  scale: number;
  stageRef: React.RefObject<Konva.Stage | null>;
  isActive: boolean;
}) {
  const allStickers = useBookStore((s) => s.stickers);
  const selectedId = useBookStore((s) => s.selectedId);
  const select = useBookStore((s) => s.select);
  const updateSticker = useBookStore((s) => s.updateSticker);
  const bg = useBookStore((s) => s.backgrounds[page]);
  const spineColor = useBookStore((s) => s.spineColor);

  const dim = pageDimensions(page);
  const stickers = allStickers.filter((s) => s.page === page);

  const showSpine = page === PAGE_FRONT || page === PAGE_BACK;
  const spineX = page === PAGE_FRONT ? 0 : dim.width - SPINE_WIDTH;

  // 親のリサイズに合わせて Stage の表示倍率と論理サイズを更新する
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    stage.scale({ x: scale, y: scale });
    stage.width(dim.width * scale);
    stage.height(dim.height * scale);
  }, [scale, dim.width, dim.height, stageRef]);

  // 用紙 (Stage) の余白部分をクリックしたらシール選択を解除する
  const handleClick = (e: Konva.KonvaEventObject<MouseEvent | TouchEvent>) => {
    if (!isActive) return;
    if (e.target === e.target.getStage()) {
      select(null);
    }
  };

  return (
    <Stage
      ref={stageRef}
      width={dim.width}
      height={dim.height}
      onMouseDown={handleClick}
      onTouchStart={handleClick}
    >
      <Layer listening={false}>
        <Rect
          x={0}
          y={0}
          width={dim.width}
          height={dim.height}
          fill={theme.colors.canvasPaper}
        />
        <Rect
          x={0}
          y={0}
          width={dim.width}
          height={dim.height}
          fill={theme.colors.canvasOverlay}
          opacity={0.4}
        />
        {bg && (
          <PageBackground src={bg} width={dim.width} height={dim.height} />
        )}
        {page === PAGE_SPREAD && (
          <Line
            points={[dim.width / 2, 8, dim.width / 2, dim.height - 8]}
            stroke={theme.colors.canvasFoldLine}
            strokeWidth={2}
            dash={[6, 6]}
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
      {showSpine && (
        <Layer listening={false}>
          <Rect
            x={spineX}
            y={0}
            width={SPINE_WIDTH}
            height={dim.height}
            fill={spineColor}
          />
        </Layer>
      )}
    </Stage>
  );
}

// キャンバス左右に置くページ送りボタン
function PageArrow({
  direction,
  onClick,
  disabled,
}: {
  direction: "left" | "right";
  onClick: () => void;
  disabled: boolean;
}) {
  const positionSx: Sx =
    direction === "left" ? { left: "-3rem" } : { right: "-3rem" };
  return (
    <Box
      as="button"
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={direction === "left" ? "前のページへ" : "次のページへ"}
      sx={{
        position: "absolute",
        top: "50%",
        transform: "translateY(-50%)",
        ...positionSx,
        width: "2.5rem",
        height: "2.5rem",
        borderRadius: theme.radii.pill,
        backgroundColor: theme.colors.surface,
        border: `1px solid ${theme.colors.surfaceBorder}`,
        color: theme.colors.text,
        boxShadow: theme.shadows.soft,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "1.25rem",
        lineHeight: 1,
        transition: "background-color 150ms",
        cursor: "pointer",
        zIndex: 20,
        "&:hover": { backgroundColor: theme.colors.surfaceMuted },
        "&:disabled": { opacity: 0.3, cursor: "not-allowed" },
      }}
    >
      {direction === "left" ? "‹" : "›"}
    </Box>
  );
}

// キャンバス下に出る現在ページの表示 (表紙 / 1 - 2 / 裏表紙)
function PageIndicator({
  wrapperWidth,
  pageIndex,
}: {
  wrapperWidth: number;
  pageIndex: number;
}) {
  if (pageIndex === PAGE_SPREAD) {
    return (
      <Box
        sx={{
          marginLeft: "auto",
          marginRight: "auto",
          paddingTop: "0.75rem",
          display: "flex",
          width: wrapperWidth,
        }}
      >
        <Box sx={{ width: "50%", display: "flex", justifyContent: "center" }}>
          <Text variant="small" tone="muted">
            1
          </Text>
        </Box>
        <Box sx={{ width: "50%", display: "flex", justifyContent: "center" }}>
          <Text variant="small" tone="muted">
            2
          </Text>
        </Box>
      </Box>
    );
  }
  const label = pageIndex === PAGE_FRONT ? "表紙" : "裏表紙";
  return (
    <Box
      sx={{
        marginLeft: "auto",
        marginRight: "auto",
        paddingTop: "0.75rem",
        display: "flex",
        justifyContent: "center",
        width: wrapperWidth,
      }}
    >
      <Text variant="small" tone="muted">
        {label}
      </Text>
    </Box>
  );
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

// シールブックのキャンバス本体。3 ページぶんの Stage を重ねて、opacity で切り替える
// 親に exportPng / exportGif を ref 経由で公開する
const SealBookCanvas = forwardRef<SealBookCanvasHandle>((_, ref) => {
  const pageIndex = useBookStore((s) => s.pageIndex);
  const nextPage = useBookStore((s) => s.nextPage);
  const prevPage = useBookStore((s) => s.prevPage);
  const select = useBookStore((s) => s.select);
  const stickers = useBookStore((s) => s.stickers);
  const selectedId = useBookStore((s) => s.selectedId);
  const removeSticker = useBookStore((s) => s.removeSticker);
  const setStickerMotion = useBookStore((s) => s.setStickerMotion);
  const containerRef = useRef<HTMLDivElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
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

  const frontStageRef = useRef<Konva.Stage>(null);
  const spreadStageRef = useRef<Konva.Stage>(null);
  const backStageRef = useRef<Konva.Stage>(null);
  const stageRefs = useMemo(
    () => [frontStageRef, spreadStageRef, backStageRef],
    []
  );

  // コンテナ幅の変化に追従して Stage の表示倍率を更新する (最大 1, 矢印分の余白を確保)
  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const next = Math.min((el.clientWidth - ARROW_RESERVE) / STAGE_WIDTH, 1);
      setScale(next);
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // 親にエクスポート関数 (PNG / GIF) を公開する
  useImperativeHandle(
    ref,
    () => ({
      // 現在表示中のページを 2 倍解像度で PNG ダウンロードする (Transformer を消すため一旦選択解除)
      exportPng: () => {
        const stage = stageRefs[pageIndex].current;
        if (!stage) return;
        select(null);
        requestAnimationFrame(() => {
          const dataUrl = stage.toDataURL({
            pixelRatio: 2 / Math.max(scale, 0.01),
            mimeType: "image/png",
          });
          const link = document.createElement("a");
          link.href = dataUrl;
          link.download = `seal-book-${Date.now()}.png`;
          link.click();
        });
      },
      // 3 ページをスライドショー化した GIF をダウンロードする
      exportGif: async () => {
        select(null);
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => resolve())
        );
        const allStickers = useBookStore.getState().stickers;
        const animatedByPage = (page: number) =>
          allStickers.filter((s) => s.page === page && s.motion !== "none");
        const blob = await generatePageSlideshowGif(
          [
            {
              stage: frontStageRef.current,
              pageWidth: COVER_WIDTH,
              pageHeight: COVER_HEIGHT,
              delayMs: FRONT_DELAY_MS,
              animatedStickers: animatedByPage(PAGE_FRONT),
            },
            {
              stage: spreadStageRef.current,
              pageWidth: STAGE_WIDTH,
              pageHeight: STAGE_HEIGHT,
              delayMs: SPREAD_DELAY_MS,
              animatedStickers: animatedByPage(PAGE_SPREAD),
            },
            {
              stage: backStageRef.current,
              pageWidth: COVER_WIDTH,
              pageHeight: COVER_HEIGHT,
              delayMs: BACK_DELAY_MS,
              animatedStickers: animatedByPage(PAGE_BACK),
            },
          ],
          scale
        );
        triggerDownload(blob, `seal-book-${Date.now()}.gif`);
      },
    }),
    [pageIndex, scale, select, stageRefs]
  );

  const wrapperWidth = STAGE_WIDTH * scale;
  const wrapperHeight = STAGE_HEIGHT * scale;

  const pages = [PAGE_FRONT, PAGE_SPREAD, PAGE_BACK];

  return (
    <Box
      ref={containerRef}
      sx={{
        width: "100%",
        maxWidth: "1100px",
        marginLeft: "auto",
        marginRight: "auto",
      }}
    >
      <Box
        ref={wrapperRef}
        sx={{
          position: "relative",
          marginLeft: "auto",
          marginRight: "auto",
          width: wrapperWidth,
          height: wrapperHeight,
        }}
      >
        {pages.map((page) => {
          const dim = pageDimensions(page);
          const pageWidth = dim.width * scale;
          const pageHeight = dim.height * scale;
          const isActive = pageIndex === page;
          return (
            <Box
              key={page}
              sx={{
                position: "absolute",
                top: 0,
                left: "50%",
                transform: "translateX(-50%)",
                transition: "opacity 400ms ease-out",
                width: pageWidth,
                height: pageHeight,
                opacity: isActive ? 1 : 0,
                pointerEvents: isActive ? "auto" : "none",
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
                <PageStage
                  page={page}
                  scale={scale}
                  stageRef={stageRefs[page]}
                  isActive={isActive}
                />
              </Box>
              {isActive && (() => {
                const selectedSticker = stickers.find(
                  (s) => s.id === selectedId && s.page === page,
                ) ?? null;
                return (
                  <>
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
                  </>
                );
              })()}
            </Box>
          );
        })}

        <PageArrow
          direction="left"
          onClick={prevPage}
          disabled={pageIndex === PAGE_FRONT}
        />
        <PageArrow
          direction="right"
          onClick={nextPage}
          disabled={pageIndex === PAGE_BACK}
        />
      </Box>

      <PageIndicator wrapperWidth={wrapperWidth} pageIndex={pageIndex} />
    </Box>
  );
});

SealBookCanvas.displayName = "SealBookCanvas";

export default SealBookCanvas;
