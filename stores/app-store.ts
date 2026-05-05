import { create } from "zustand";
import { persist } from "zustand/middleware";

export type AppMode = "book" | "collage";

type State = {
  mode: AppMode;
};

type Actions = {
  setMode: (mode: AppMode) => void;
};

export const useAppStore = create<State & Actions>()(
  persist(
    (set) => ({
      mode: "collage",
      setMode: (mode) => set({ mode }),
    }),
    { name: "digital-seal-book/app", skipHydration: true },
  ),
);
