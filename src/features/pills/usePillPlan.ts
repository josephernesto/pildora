import { create } from "zustand";
import { queries } from "../../database/queries";

export const usePillPlan = create<{ refresh: number; bump: () => void; getPlan: () => ReturnType<typeof queries.getActivePlan> }>((set) => ({
  refresh: 0,
  bump: () => set((state) => ({ refresh: state.refresh + 1 })),
  getPlan: () => queries.getActivePlan(),
}));
