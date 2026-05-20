import type Konva from "konva";
import { GIFEncoder, applyPalette, quantize } from "gifenc";
import { STAGE_HEIGHT, STAGE_WIDTH } from "./types";
import type { Sticker } from "./types";
import { theme } from "./theme";
import {
  MOTION_FRAME_COUNT,
  MOTION_FRAME_DELAY_MS,
  motionTransformAt,
} from "./motion";

// GIF 1 ページ分の入力 (Konva Stage と、その中で動かすシール)
export type GifFrameSpec = {
  stage: Konva.Stage | null;
  pageWidth: number;
  pageHeight: number;
  delayMs: number;
  animatedStickers?: Sticker[];
};

// 出力 GIF のキャンバスサイズ
export type GifTargetSize = {
  width: number;
  height: number;
};

const DEFAULT_TARGET: GifTargetSize = {
  width: STAGE_WIDTH,
  height: STAGE_HEIGHT,
};

// ページ切替時の閉じるアニメーション (横にすぼまるトランジション) のフレーム数と間隔
const TRANSITION_FRAME_COUNT = 6;
const TRANSITION_FRAME_DELAY_MS = 50;

type Capture = {
  canvas: HTMLCanvasElement;
  pageX: number;
  pageY: number;
  pageWidth: number;
  pageHeight: number;
  delayMs: number;
};

// Stage を等倍 (pixelRatio = 1/scale) でラスタライズし、target キャンバスに中央寄せで貼り付ける
const compositeStageToTarget = (
  stage: Konva.Stage,
  scale: number,
  pageWidth: number,
  pageHeight: number,
  delayMs: number,
  target: GifTargetSize,
): Capture | null => {
  const canvas = document.createElement("canvas");
  canvas.width = target.width;
  canvas.height = target.height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const pixelRatio = scale > 0 ? 1 / scale : 1;
  const stageCanvas = stage.toCanvas({ pixelRatio });

  ctx.fillStyle = theme.colors.surface;
  ctx.fillRect(0, 0, target.width, target.height);
  const dx = (target.width - pageWidth) / 2;
  const dy = (target.height - pageHeight) / 2;
  ctx.drawImage(stageCanvas, dx, dy, pageWidth, pageHeight);

  return {
    canvas,
    pageX: dx,
    pageY: dy,
    pageWidth,
    pageHeight,
    delayMs,
  };
};

// 指定時刻のモーション値を各シールノードに直接適用する (GIF キャプチャ用)
const applyMotionToNodes = (stage: Konva.Stage, stickers: Sticker[], timeMs: number) => {
  for (const sticker of stickers) {
    const node = stage.findOne(`#${sticker.id}`);
    if (!node) continue;
    const transform = motionTransformAt(sticker.motion, timeMs);
    node.rotation(sticker.rotation + transform.rotationOffsetDeg);
    node.y(sticker.y + transform.yOffsetPx);
    node.scaleX(transform.scale);
    node.scaleY(transform.scale);
  }
  stage.batchDraw();
};

// applyMotionToNodes で動かしたノードを元の静止状態に戻す
const restoreNodes = (stage: Konva.Stage, stickers: Sticker[]) => {
  for (const sticker of stickers) {
    const node = stage.findOne(`#${sticker.id}`);
    if (!node) continue;
    node.rotation(sticker.rotation);
    node.y(sticker.y);
    node.scaleX(1);
    node.scaleY(1);
  }
  stage.batchDraw();
};

// 1 ページ分のフレーム列を作る
// 動くシールが無ければ静止画 1 枚、有ればモーション 1 サイクルを MOTION_FRAME_COUNT 枚に分割
const captureFrame = (
  frame: GifFrameSpec,
  scale: number,
  target: GifTargetSize,
): Capture[] => {
  if (!frame.stage) return [];

  const animated = frame.animatedStickers?.filter((s) => s.motion !== "none") ?? [];
  if (animated.length === 0) {
    const single = compositeStageToTarget(
      frame.stage,
      scale,
      frame.pageWidth,
      frame.pageHeight,
      frame.delayMs,
      target,
    );
    return single ? [single] : [];
  }

  const captures: Capture[] = [];
  // モーション 1 サイクルを等分してフレームを撮る
  for (let i = 0; i < MOTION_FRAME_COUNT; i++) {
    const t = i * MOTION_FRAME_DELAY_MS;
    applyMotionToNodes(frame.stage, animated, t);
    const cap = compositeStageToTarget(
      frame.stage,
      scale,
      frame.pageWidth,
      frame.pageHeight,
      MOTION_FRAME_DELAY_MS,
      target,
    );
    if (cap) captures.push(cap);
  }
  restoreNodes(frame.stage, animated);
  return captures;
};

// 複数ページをスライドショー風につないだ GIF を生成して返す
// ページ間は横にすぼまるトランジションを挟む
export async function generatePageSlideshowGif(
  frames: GifFrameSpec[],
  scale: number,
  target: GifTargetSize = DEFAULT_TARGET,
): Promise<Blob> {
  const groups: Capture[][] = frames.map((f) => captureFrame(f, scale, target));
  const nonEmpty = groups.filter((g) => g.length > 0);
  if (nonEmpty.length === 0) throw new Error("No frames to encode");

  // トランジション合成用の作業キャンバス
  const blend = document.createElement("canvas");
  blend.width = target.width;
  blend.height = target.height;
  const blendCtx = blend.getContext("2d");
  if (!blendCtx) throw new Error("Cannot get 2d canvas context");

  const gif = GIFEncoder();

  // 1 フレームを 256 色に量子化して GIF にエンコードする
  const writeCanvas = (canvas: HTMLCanvasElement, delayMs: number) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const imageData = ctx.getImageData(0, 0, target.width, target.height);
    const rgba = new Uint8ClampedArray(imageData.data);
    const palette = quantize(rgba, 256);
    const indexed = applyPalette(rgba, palette);
    gif.writeFrame(indexed, target.width, target.height, {
      palette,
      delay: delayMs,
    });
  };

  // 各ページのフレーム列を書き出し、ページ間にトランジションフレームを挿入する
  for (let g = 0; g < nonEmpty.length; g++) {
    const group = nonEmpty[g];

    for (const cap of group) {
      writeCanvas(cap.canvas, cap.delayMs);
    }

    const nextGroup = nonEmpty[g + 1];
    if (!nextGroup) continue;

    const lastCap = group[group.length - 1];
    const nextFirst = nextGroup[0];
    const anchorX = lastCap.pageX;

    // 現ページを横方向にすぼめながらフェードアウトし、その下に次ページを覗かせる
    for (let k = 1; k <= TRANSITION_FRAME_COUNT; k++) {
      const progress = k / (TRANSITION_FRAME_COUNT + 1);
      const scaleX = 1 - progress;
      const opacity = 1 - progress;

      blendCtx.fillStyle = theme.colors.surface;
      blendCtx.fillRect(0, 0, target.width, target.height);
      blendCtx.drawImage(nextFirst.canvas, 0, 0);

      blendCtx.save();
      blendCtx.globalAlpha = opacity;
      blendCtx.translate(anchorX, 0);
      blendCtx.scale(scaleX, 1);
      blendCtx.translate(-anchorX, 0);
      blendCtx.drawImage(
        lastCap.canvas,
        lastCap.pageX,
        lastCap.pageY,
        lastCap.pageWidth,
        lastCap.pageHeight,
        lastCap.pageX,
        lastCap.pageY,
        lastCap.pageWidth,
        lastCap.pageHeight,
      );
      blendCtx.restore();

      writeCanvas(blend, TRANSITION_FRAME_DELAY_MS);
    }
  }

  gif.finish();
  const bytes = new Uint8Array(gif.bytes());
  return new Blob([bytes], { type: "image/gif" });
}
