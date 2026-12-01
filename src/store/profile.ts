"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { DEFAULT_CONFIG, EXAMPLE_CONFIG, migrate, type BlockKey, type Config } from "@/lib/config";

type State = {
  cfg: Config;
  /** Last block switched on, for the "just added" mark. Not saved. */
  justAdded: BlockKey | null;
  /** The example profile is loaded and still has the example's name. */
  example: boolean;
  set: (patch: Partial<Config>) => void;
  loadExample: () => void;
  toggle: (key: BlockKey) => void;
  reset: () => void;
};

/** The builder's state, saved in localStorage so a reload keeps the work. */
export const useProfile = create<State>()(
  persist(
    (set) => ({
      cfg: DEFAULT_CONFIG,
      justAdded: null,
      example: false,
      // Putting in your own name ends example mode. Typing a username alone does
      // not: Import needs to know it is replacing the example, and ends it itself.
      set: (patch) =>
        set((s) => ({
          cfg: { ...s.cfg, ...patch },
          example: s.example && (patch.name ?? s.cfg.name) === EXAMPLE_CONFIG.name,
        })),
      loadExample: () => set({ cfg: EXAMPLE_CONFIG, justAdded: null, example: true }),
      toggle: (key) =>
        set((s) => {
          const on = !s.cfg.on[key];
          return { cfg: { ...s.cfg, on: { ...s.cfg.on, [key]: on } }, justAdded: on ? key : s.justAdded === key ? null : s.justAdded };
        }),
      reset: () => set({ cfg: DEFAULT_CONFIG, justAdded: null, example: false }),
    }),
    {
      name: "my-github-bio",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ cfg: s.cfg, example: s.example }),
      merge: (saved, current) => ({ ...current, cfg: migrate((saved as { cfg?: unknown })?.cfg), example: !!(saved as { example?: boolean })?.example }),
      skipHydration: true,
    },
  ),
);
