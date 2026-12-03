"use client";

import { useSyncExternalStore } from "react";
import { createLocalStore } from "./local-store";

export interface Settings {
  /** Name used in the greeting. */
  name: string;
  /** Enables Framer Motion transitions and floating illustrations. */
  animations: boolean;
  /** Show the explanation automatically after checking an answer. */
  autoExplanation: boolean;
  /** Show keyboard shortcut hints on the quiz screen. */
  keyboardHints: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
  name: "",
  animations: true,
  autoExplanation: true,
  keyboardHints: true,
};

const store = createLocalStore<Settings>("mathlab:settings:v1", DEFAULT_SETTINGS, (raw) => ({
  ...DEFAULT_SETTINGS,
  ...(raw && typeof raw === "object" ? (raw as Partial<Settings>) : {}),
}));

export function useSettings(): [Settings, (patch: Partial<Settings>) => void] {
  const settings = useSyncExternalStore(store.subscribe, store.get, store.getServer);
  return [settings, (patch) => store.set((prev) => ({ ...prev, ...patch }))];
}

export const resetSettings = () => store.set(DEFAULT_SETTINGS);
