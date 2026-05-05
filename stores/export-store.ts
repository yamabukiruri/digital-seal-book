import { create } from "zustand";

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
  registerExporters: (ownerId, exportPng, exportGif) =>
    set({ ownerId, exportPng, exportGif }),
  unregisterExporters: (ownerId) =>
    set((state) =>
      state.ownerId === ownerId
        ? { ownerId: null, exportPng: null, exportGif: null }
        : state,
    ),
  setIsExportingGif: (value) => set({ isExportingGif: value }),
}));
