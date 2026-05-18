import { create } from "zustand";

type PillState = { refreshKey: number; bump: () => void };
export const usePillStore = create<PillState>((set) => ({ refreshKey: 0, bump: () => set((s) => ({ refreshKey: s.refreshKey + 1 })) }));
