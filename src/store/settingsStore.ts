import { create } from "zustand";

type SettingsState = { notificationsEnabled: boolean; setNotificationsEnabled: (v: boolean) => void };

export const useSettingsStore = create<SettingsState>((set) => ({
  notificationsEnabled: true,
  setNotificationsEnabled: (v) => set({ notificationsEnabled: v }),
}));
