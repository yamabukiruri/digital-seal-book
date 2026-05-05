import { create } from "zustand";
import {
  LAST_PAGE,
  PAGE_FRONT,
  PAGE_SPREAD,
  TOTAL_PAGES,
  pageDimensions,
} from "@/lib/types";
import type { Motion, Sticker } from "@/lib/types";
import { spinePalette } from "@/lib/theme";

const DEFAULT_SPINE_COLOR = spinePalette[0].value;

type State = {
  stickers: Sticker[];
  backgrounds: (string | null)[];
  selectedId: string | null;
  pageIndex: number;
  spineColor: string;
};

type Actions = {
  addSticker: (src: string, naturalWidth: number, naturalHeight: number) => void;
  updateSticker: (id: string, patch: Partial<Sticker>) => void;
  removeSticker: (id: string) => void;
  setStickerMotion: (id: string, motion: Motion) => void;
  setBackgroundForCurrentPage: (src: string | null) => void;
  setSpineColor: (color: string) => void;
  select: (id: string | null) => void;
  setPage: (index: number) => void;
  nextPage: () => void;
  prevPage: () => void;
  clear: () => void;
};

const fitInto = (w: number, h: number, max: number) => {
  const scale = Math.min(max / w, max / h, 1);
  return { width: w * scale, height: h * scale };
};

const clampPage = (index: number) =>
  Math.max(PAGE_FRONT, Math.min(LAST_PAGE, index));

const emptyBackgrounds = (): (string | null)[] => Array(TOTAL_PAGES).fill(null);

export const useStickerStore = create<State & Actions>((set) => ({
  stickers: [],
  backgrounds: emptyBackgrounds(),
  selectedId: null,
  pageIndex: PAGE_SPREAD,
  spineColor: DEFAULT_SPINE_COLOR,

  addSticker: (src, naturalWidth, naturalHeight) =>
    set((state) => {
      const page = state.pageIndex;
      const dim = pageDimensions(page);
      const { width, height } = fitInto(naturalWidth, naturalHeight, 180);
      const id = `s_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const sticker: Sticker = {
        id,
        src,
        width,
        height,
        x: dim.width / 2 - width / 2,
        y: dim.height / 2 - height / 2,
        rotation: 0,
        page,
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

  setBackgroundForCurrentPage: (src) =>
    set((state) => ({
      backgrounds: state.backgrounds.map((bg, i) => (i === state.pageIndex ? src : bg)),
    })),

  setSpineColor: (color) => set({ spineColor: color }),

  select: (id) => set({ selectedId: id }),

  setPage: (index) => set({ pageIndex: clampPage(index), selectedId: null }),

  nextPage: () =>
    set((state) => ({
      pageIndex: clampPage(state.pageIndex + 1),
      selectedId: null,
    })),

  prevPage: () =>
    set((state) => ({
      pageIndex: clampPage(state.pageIndex - 1),
      selectedId: null,
    })),

  clear: () =>
    set({
      stickers: [],
      backgrounds: emptyBackgrounds(),
      selectedId: null,
      pageIndex: PAGE_SPREAD,
      spineColor: DEFAULT_SPINE_COLOR,
    }),
}));
