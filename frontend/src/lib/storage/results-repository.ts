"use client";

import { useSyncExternalStore } from "react";
import type { AttemptResult } from "../types";
import { createLocalStore } from "./local-store";
import { api, serverMode } from "../api";

/**
 * Result history.
 *
 * The UI talks only to `resultsRepository` / `useResults`, so the local
 * implementation can later be swapped for an API-backed one (user accounts,
 * teacher dashboards) without touching components.
 */
export interface ResultsRepository {
  list(): AttemptResult[];
  latest(): AttemptResult | undefined;
  save(result: AttemptResult): void;
  clear(): void;
}

const MAX_HISTORY = 50;
const EMPTY: AttemptResult[] = [];

const store = createLocalStore<AttemptResult[]>("mathlab:results:v1", EMPTY, (raw) =>
  Array.isArray(raw) ? (raw as AttemptResult[]) : EMPTY,
);

export const resultsRepository: ResultsRepository = {
  list: () => store.get(),
  latest: () => store.get()[0],
  save: (result) => store.set((prev) => [result, ...prev.filter((r) => r.id !== result.id)].slice(0, MAX_HISTORY)),
  clear: () => {
    store.set(EMPTY);
    if (serverMode) void api.clearHistory().catch(() => undefined);
  },
};

/**
 * Server mode: the Python backend is the source of truth for history;
 * localStorage only caches it for instant rendering.
 */
export async function syncResultsFromServer(): Promise<void> {
  if (!serverMode) return;
  try {
    store.set(await api.history());
  } catch {
    /* offline — keep the cached copy */
  }
}

/** Newest first. Empty on the server and during hydration. */
export function useResults(): AttemptResult[] {
  return useSyncExternalStore(store.subscribe, store.get, store.getServer);
}

export interface ResultStats {
  attempts: number;
  totalPoints: number;
  averagePercentage: number;
  bestPercentage: number;
  /** Consecutive days (ending today or yesterday) with at least one attempt. */
  streakDays: number;
}

const dayKey = (d: Date) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;

export function computeStats(results: AttemptResult[], today = new Date()): ResultStats {
  if (results.length === 0) {
    return { attempts: 0, totalPoints: 0, averagePercentage: 0, bestPercentage: 0, streakDays: 0 };
  }
  const totalPoints = results.reduce((s, r) => s + r.score, 0);
  const averagePercentage = Math.round(results.reduce((s, r) => s + r.percentage, 0) / results.length);
  const bestPercentage = Math.max(...results.map((r) => r.percentage));

  const days = new Set(results.map((r) => dayKey(new Date(r.finishedAt))));
  const cursor = new Date(today);
  if (!days.has(dayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streakDays = 0;
  while (days.has(dayKey(cursor))) {
    streakDays++;
    cursor.setDate(cursor.getDate() - 1);
  }
  return { attempts: results.length, totalPoints, averagePercentage, bestPercentage, streakDays };
}
