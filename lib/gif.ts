import type Konva from "konva";
import { GIFEncoder, applyPalette, quantize } from "gifenc";
import { STAGE_HEIGHT, STAGE_WIDTH } from "./types";
import { theme } from "./theme";

export type GifFrameSpec = {
  stage: Konva.Stage | null;
  pageWidth: number;
  pageHeight: number;
  delayMs: number;
};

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

const captureFrame = (frame: GifFrameSpec, scale: number): Capture | null => {
  if (!frame.stage) return null;
  const target = document.createElement("canvas");
  target.width = STAGE_WIDTH;
  target.height = STAGE_HEIGHT;
  const ctx = target.getContext("2d");
  if (!ctx) return null;

  const pixelRatio = scale > 0 ? 1 / scale : 1;
  const stageCanvas = frame.stage.toCanvas({ pixelRatio });

  ctx.fillStyle = theme.colors.surface;
  ctx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
  const dx = (STAGE_WIDTH - frame.pageWidth) / 2;
  const dy = (STAGE_HEIGHT - frame.pageHeight) / 2;
  ctx.drawImage(stageCanvas, dx, dy, frame.pageWidth, frame.pageHeight);

  return {
    canvas: target,
    pageX: dx,
    pageY: dy,
    pageWidth: frame.pageWidth,
    pageHeight: frame.pageHeight,
    delayMs: frame.delayMs,
  };
};

export async function generatePageSlideshowGif(
  frames: GifFrameSpec[],
  scale: number,
): Promise<Blob> {
  const captures: Capture[] = [];
  for (const frame of frames) {
    const capture = captureFrame(frame, scale);
    if (capture) captures.push(capture);
  }
  if (captures.length === 0) throw new Error("No frames to encode");

  const blend = document.createElement("canvas");
  blend.width = STAGE_WIDTH;
  blend.height = STAGE_HEIGHT;
  const blendCtx = blend.getContext("2d");
  if (!blendCtx) throw new Error("Cannot get 2d canvas context");

  const gif = GIFEncoder();

  const writeCanvas = (canvas: HTMLCanvasElement, delayMs: number) => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const imageData = ctx.getImageData(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
    const rgba = new Uint8ClampedArray(imageData.data);
    const palette = quantize(rgba, 256);
    const indexed = applyPalette(rgba, palette);
    gif.writeFrame(indexed, STAGE_WIDTH, STAGE_HEIGHT, {
      palette,
      delay: delayMs,
    });
  };

  for (let i = 0; i < captures.length; i++) {
    const cap = captures[i];
    writeCanvas(cap.canvas, cap.delayMs);

    const next = captures[i + 1];
    if (!next) continue;

    const anchorX = cap.pageX;
    for (let k = 1; k <= TRANSITION_FRAME_COUNT; k++) {
      const progress = k / (TRANSITION_FRAME_COUNT + 1);
      const scaleX = 1 - progress;
      const opacity = 1 - progress;

      blendCtx.fillStyle = theme.colors.surface;
      blendCtx.fillRect(0, 0, STAGE_WIDTH, STAGE_HEIGHT);
      blendCtx.drawImage(next.canvas, 0, 0);

      blendCtx.save();
      blendCtx.globalAlpha = opacity;
      blendCtx.translate(anchorX, 0);
      blendCtx.scale(scaleX, 1);
      blendCtx.translate(-anchorX, 0);
      blendCtx.drawImage(
        cap.canvas,
        cap.pageX,
        cap.pageY,
        cap.pageWidth,
        cap.pageHeight,
        cap.pageX,
        cap.pageY,
        cap.pageWidth,
        cap.pageHeight,
      );
      blendCtx.restore();

      writeCanvas(blend, TRANSITION_FRAME_DELAY_MS);
    }
  }

  gif.finish();
  const bytes = new Uint8Array(gif.bytes());
  return new Blob([bytes], { type: "image/gif" });
}
