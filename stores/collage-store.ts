import { create } from "zustand";
import type { Motion, Sticker } from "@/lib/types";

export type CanvasPreset = "square" | "portrait" | "landscape" | "custom";

export type CanvasSize = {
  preset: CanvasPreset;
  width: number;
  height: number;
};

export const CANVAS_PRESETS: Record<
  Exclude<CanvasPreset, "custom">,
  { label: string; width: number; height: number }
> = {
  square: { label: "正方形 1:1", width: 800, height: 800 },
  portrait: { label: "縦長 4:5", width: 640, height: 800 },
  landscape: { label: "横長 16:9", width: 960, height: 540 },
};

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

const fitInto = (w: number, h: number, max: number) => {
  const scale = Math.min(max / w, max / h, 1);
  return { width: w * scale, height: h * scale };
};

export const useCollageStore = create<State & Actions>((set) => ({
  stickers: [],
  background: null,
  selectedId: null,
  canvasSize: DEFAULT_CANVAS_SIZE,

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

  updateSticker: (id, patch) =>
    set((state) => ({
      stickers: state.stickers.map((s) => (s.id === id ? { ...s, ...patch } : s)),
    })),

  removeSticker: (id) =>
    set((state) => ({
      stickers: state.stickers.filter((s) => s.id !== id),
      selectedId: state.selectedId === id ? null : state.selectedId,
    })),

  setStickerMotion: (id, motion) =>
    set((state) => ({
      stickers: state.stickers.map((s) => (s.id === id ? { ...s, motion } : s)),
    })),

  setBackground: (src) => set({ background: src }),

  setCanvasSize: (size) => set({ canvasSize: size }),

  select: (id) => set({ selectedId: id }),

  clear: () =>
    set({
      stickers: [],
      background: null,
      selectedId: null,
      canvasSize: DEFAULT_CANVAS_SIZE,
    }),
}));
