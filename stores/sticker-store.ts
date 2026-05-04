import { create } from "zustand";
import type { Sticker } from "@/lib/types";
import { STAGE_HEIGHT, STAGE_WIDTH } from "@/lib/types";

type State = {
  stickers: Sticker[];
  background: string | null;
  selectedId: string | null;
};

type Actions = {
  addSticker: (src: string, naturalWidth: number, naturalHeight: number) => void;
  updateSticker: (id: string, patch: Partial<Sticker>) => void;
  removeSticker: (id: string) => void;
  setBackground: (src: string | null) => void;
  select: (id: string | null) => void;
  clear: () => void;
};

const fitInto = (w: number, h: number, max: number) => {
  const scale = Math.min(max / w, max / h, 1);
  return { width: w * scale, height: h * scale };
};

export const useStickerStore = create<State & Actions>((set) => ({
  stickers: [],
  background: null,
  selectedId: null,

  addSticker: (src, naturalWidth, naturalHeight) =>
    set((state) => {
      const { width, height } = fitInto(naturalWidth, naturalHeight, 180);
      const id = `s_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const sticker: Sticker = {
        id,
        src,
        width,
        height,
        x: STAGE_WIDTH / 2 - width / 2,
        y: STAGE_HEIGHT / 2 - height / 2,
        rotation: 0,
      };
      return { stickers: [...state.stickers, sticker], selectedId: id };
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

  setBackground: (src) => set({ background: src }),

  select: (id) => set({ selectedId: id }),

  clear: () => set({ stickers: [], background: null, selectedId: null }),
}));
