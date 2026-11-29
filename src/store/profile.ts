"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { DEFAULT_CONFIG, migrate, type BlockKey, type Config } from "@/lib/config";

type State = {
  cfg: Config;
  /** Last block switched on, for the "just added" mark. Not saved. */
  justAdded: BlockKey | null;
  set: (patch: Partial<Config>) => void;
  toggle: (key: BlockKey) => void;
  reset: () => void;
};

export const useProfile = create<State>()(
  persist(
    (set) => ({
      cfg: DEFAULT_CONFIG,
      justAdded: null,
      set: (patch) => set((s) => ({ cfg: { ...s.cfg, ...patch } })),
      toggle: (key) =>
        set((s) => {
          const on = !s.cfg.on[key];
          return { cfg: { ...s.cfg, on: { ...s.cfg.on, [key]: on } }, justAdded: on ? key : s.justAdded === key ? null : s.justAdded };
        }),
      reset: () => set({ cfg: DEFAULT_CONFIG, justAdded: null }),
    }),
    {
      name: "my-github-bio",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ cfg: s.cfg }),
      merge: (saved, current) => ({ ...current, cfg: migrate((saved as { cfg?: unknown })?.cfg) }),
      skipHydration: true,
    },
  ),
);
