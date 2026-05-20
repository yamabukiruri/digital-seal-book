import { create } from "zustand";

// サイドバーの「ダウンロード」ボタンと、各キャンバスのエクスポート関数を仲介するストア
// 現在表示中のキャンバスが自分のエクスポータを登録し、サイドバーから呼び出される
type State = {
  ownerId: string | null;
  exportPng: (() => void) | null;
  exportGif: (() => Promise<void>) | null;
  isExportingGif: boolean;
};

type Actions = {
  registerExporters: (
    ownerId: string,
    exportPng: () => void,
    exportGif: () => Promise<void>,
  ) => void;
  unregisterExporters: (ownerId: string) => void;
  setIsExportingGif: (value: boolean) => void;
};

export const useExportStore = create<State & Actions>((set) => ({
  ownerId: null,
  exportPng: null,
  exportGif: null,
  isExportingGif: false,
  // 現在表示中のキャンバスがエクスポート関数を登録する
  registerExporters: (ownerId, exportPng, exportGif) =>
    set({ ownerId, exportPng, exportGif }),
  // 登録時の ownerId と一致するときだけ解除する (フォーマット切替時の競合を防ぐ)
  unregisterExporters: (ownerId) =>
    set((state) =>
      state.ownerId === ownerId
        ? { ownerId: null, exportPng: null, exportGif: null }
        : state,
    ),
  // GIF エクスポート中フラグ。ダウンロードボタンのローディング表示に使う
  setIsExportingGif: (value) => set({ isExportingGif: value }),
}));
