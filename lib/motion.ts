import type { Motion } from "./types";

// GIF エクスポート時のアニメーション 1 ループ長 / フレーム数 / フレーム間隔
export const MOTION_CYCLE_MS = 3000;
export const MOTION_FRAME_COUNT = 24;
export const MOTION_FRAME_DELAY_MS = MOTION_CYCLE_MS / MOTION_FRAME_COUNT;

// 各モーションのサイン波周期 (ms)
const PERIOD_MS: Record<Exclude<Motion, "none">, number> = {
  wobble: 1500,
  float: 1500,
  pulse: 1000,
};

// 各モーションの振幅 (回転角・移動量・拡縮倍率)
const WOBBLE_AMP_DEG = 3;
const FLOAT_AMP_PX = 6;
const PULSE_AMP = 0.05;

// オーバーレイのボタンに表示する 1 文字ラベル
export const motionShortLabel: Record<Motion, string> = {
  none: "無",
  wobble: "揺",
  float: "浮",
  pulse: "鼓",
};

// title 属性や aria-label に使う長いラベル
export const motionLongLabel: Record<Motion, string> = {
  none: "モーションなし",
  wobble: "揺れる",
  float: "浮遊する",
  pulse: "鼓動する",
};

// 1 フレームで Konva ノードに適用するオフセット値
export type MotionTransform = {
  rotationOffsetDeg: number;
  yOffsetPx: number;
  scale: number;
};

// 指定時刻 (ms) におけるモーションのオフセットを計算する
export const motionTransformAt = (motion: Motion, timeMs: number): MotionTransform => {
  if (motion === "none") {
    return { rotationOffsetDeg: 0, yOffsetPx: 0, scale: 1 };
  }
  const period = PERIOD_MS[motion];
  const phase = Math.sin((timeMs / period) * 2 * Math.PI);
  if (motion === "wobble") {
    return { rotationOffsetDeg: WOBBLE_AMP_DEG * phase, yOffsetPx: 0, scale: 1 };
  }
  if (motion === "float") {
    return { rotationOffsetDeg: 0, yOffsetPx: FLOAT_AMP_PX * phase, scale: 1 };
  }
  return { rotationOffsetDeg: 0, yOffsetPx: 0, scale: 1 + PULSE_AMP * phase };
};
