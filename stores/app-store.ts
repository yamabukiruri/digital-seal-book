import { create } from "zustand";
import { persist } from "zustand/middleware";

// アプリ全体のフォーマット (シールブック / コラージュ)
export type AppMode = "book" | "collage";

type State = {
  mode: AppMode;
};

type Actions = {
  setMode: (mode: AppMode) => void;
};

// 選択中のフォーマットを localStorage に保存するストア
// skipHydration: SSR と CSR の hydration ミスマッチを避けるため、明示的に hydrate する
export const useAppStore = create<State & Actions>()(
  persist(
    (set) => ({
      mode: "collage",
      setMode: (mode) => set({ mode }),
    }),
    { name: "digital-seal-book/app", skipHydration: true },
  ),
);
