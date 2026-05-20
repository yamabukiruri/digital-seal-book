import { create } from "zustand";
import type { Motion, Sticker } from "@/lib/types";

// コラージュキャンバスの形状プリセット
export type CanvasPreset = "square" | "portrait" | "landscape" | "custom";

// 現在のキャンバスサイズ (プリセット + 実寸)
export type CanvasSize = {
  preset: CanvasPreset;
  width: number;
  height: number;
};

// プリセット選択時に適用する寸法
export const CANVAS_PRESETS: Record<
  Exclude<CanvasPreset, "custom">,
  { label: string; width: number; height: number }
> = {
  square: { label: "正方形 1:1", width: 800, height: 800 },
  portrait: { label: "縦長 4:5", width: 640, height: 800 },
  landscape: { label: "横長 16:9", width: 960, height: 540 },
};

// custom サイズ入力時の許容範囲 (px)
export const CANVAS_MIN_SIZE = 200;
export const CANVAS_MAX_SIZE = 1920;

const DEFAULT_CANVAS_SIZE: CanvasSize = {
  preset: "square",
  ...CANVAS_PRESETS.square,
};

type State = {
  stickers: Sticker[];
  background: string | null;
  selectedId: string | null;
  canvasSize: CanvasSize;
};

type Actions = {
  addSticker: (src: string, naturalWidth: number, naturalHeight: number) => void;
  updateSticker: (id: string, patch: Partial<Sticker>) => void;
  removeSticker: (id: string) => void;
  setStickerMotion: (id: string, motion: Motion) => void;
  setBackground: (src: string | null) => void;
  setCanvasSize: (size: CanvasSize) => void;
  select: (id: string | null) => void;
  clear: () => void;
};

// 元画像のアスペクト比を保ったまま、辺の最大値が max 以下になるサイズに縮める
const fitInto = (w: number, h: number, max: number) => {
  const scale = Math.min(max / w, max / h, 1);
  return { width: w * scale, height: h * scale };
};

// コラージュモードの状態を保持するストア
// 1 枚絵を作るためのキャンバス・シール・背景を扱う (シールブックと違いページ概念は無い)
export const useCollageStore = create<State & Actions>((set) => ({
  stickers: [],
  background: null,
  selectedId: null,
  canvasSize: DEFAULT_CANVAS_SIZE,

  // キャンバス中央にシールを追加し、追加したシールを選択状態にする
  addSticker: (src, naturalWidth, naturalHeight) =>
    set((state) => {
      const cw = state.canvasSize.width;
      const ch = state.canvasSize.height;
      const { width, height } = fitInto(naturalWidth, naturalHeight, Math.min(cw, ch) / 3);
      const id = `c_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const sticker: Sticker = {
        id,
        src,
        width,
        height,
        x: cw / 2 - width / 2,
        y: ch / 2 - height / 2,
        rotation: 0,
        page: 0,
        motion: "none",
      };
      return {
        stickers: [...state.stickers, sticker],
        selectedId: id,
      };
    }),

  // シールの位置・サイズ・回転などを部分更新する
  updateSticker: (id, patch) =>
    set((state) => ({
      stickers: state.stickers.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    })),

  // シールを削除し、それが選択中なら選択も解除する
  removeSticker: (id) =>
    set((state) => ({
      stickers: state.stickers.filter((s) => s.id !== id),
      selectedId: state.selectedId === id ? null : state.selectedId,
    })),

  // シールに付けるモーションを差し替える
  setStickerMotion: (id, motion) =>
    set((state) => ({
      stickers: state.stickers.map((s) => (s.id === id ? { ...s, motion } : s)),
    })),

  // 背景画像を差し替える (null で削除)
  setBackground: (src) => set({ background: src }),

  // キャンバスのサイズプリセット / 実寸を変更する
  setCanvasSize: (size) => set({ canvasSize: size }),

  // シールの選択状態を切り替える (null で選択解除)
  select: (id) => set({ selectedId: id }),

  // 全シール・背景・キャンバスサイズをリセットして初期状態に戻す
  clear: () =>
    set({
      stickers: [],
      background: null,
      selectedId: null,
      canvasSize: DEFAULT_CANVAS_SIZE,
    }),
}));
