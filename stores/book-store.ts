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

// 元画像のアスペクト比を保ったまま、辺の最大値が max 以下になるサイズに縮める
const fitInto = (w: number, h: number, max: number) => {
  const scale = Math.min(max / w, max / h, 1);
  return { width: w * scale, height: h * scale };
};

// ページ番号を有効範囲 [PAGE_FRONT, LAST_PAGE] に丸める
const clampPage = (index: number) =>
  Math.max(PAGE_FRONT, Math.min(LAST_PAGE, index));

// ページ数ぶんの null 配列 (背景画像が未設定の状態) を作る
const emptyBackgrounds = (): (string | null)[] => Array(TOTAL_PAGES).fill(null);

// シールブックモードの状態を保持するストア
// ページごとに背景画像を持ち、シールは全ページ共通配列の page フィールドで区別する
export const useBookStore = create<State & Actions>((set) => ({
  stickers: [],
  backgrounds: emptyBackgrounds(),
  selectedId: null,
  pageIndex: PAGE_SPREAD,
  spineColor: DEFAULT_SPINE_COLOR,

  // 現在表示中のページの中央にシールを追加し、追加したシールを選択状態にする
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

  // 現在表示中のページの背景画像を差し替える (null で削除)
  setBackgroundForCurrentPage: (src) =>
    set((state) => ({
      backgrounds: state.backgrounds.map((bg, i) => (i === state.pageIndex ? src : bg)),
    })),

  // 背表紙の色を変更する
  setSpineColor: (color) => set({ spineColor: color }),

  // シールの選択状態を切り替える (null で選択解除)
  select: (id) => set({ selectedId: id }),

  // 任意のページに飛ぶ。選択は別ページに残らないよう解除する
  setPage: (index) => set({ pageIndex: clampPage(index), selectedId: null }),

  // 次ページへ
  nextPage: () =>
    set((state) => ({
      pageIndex: clampPage(state.pageIndex + 1),
      selectedId: null,
    })),

  // 前ページへ
  prevPage: () =>
    set((state) => ({
      pageIndex: clampPage(state.pageIndex - 1),
      selectedId: null,
    })),

  // 全シール・背景・選択をリセットして初期状態に戻す
  clear: () =>
    set({
      stickers: [],
      backgrounds: emptyBackgrounds(),
      selectedId: null,
      pageIndex: PAGE_SPREAD,
      spineColor: DEFAULT_SPINE_COLOR,
    }),
}));
