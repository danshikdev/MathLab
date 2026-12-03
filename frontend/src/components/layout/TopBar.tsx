"use client";

import Link from "next/link";
import { Flame, Star, User } from "lucide-react";
import { computeStats, useResults } from "@/lib/storage/results-repository";
import { useSettings } from "@/lib/storage/settings-store";
import { Logo } from "./Logo";

export function TopBar() {
  const results = useResults();
  const [settings] = useSettings();
  const stats = computeStats(results);

  return (
    <div className="mb-5 flex items-center justify-between gap-3 md:mb-6 md:justify-end">
      <div className="md:hidden">
        <Logo dark />
      </div>
      <div className="flex items-center gap-2">
        <span
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/80 bg-white/85 px-3 text-sm font-bold text-ink shadow-soft"
          title="Қатарынан белсенді күндер"
        >
          <Flame className="size-4 text-orange-500" fill="currentColor" />
          {stats.streakDays}
          <span className="hidden font-semibold text-ink-soft sm:inline">күн қатарынан</span>
        </span>
        <span
          className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/80 bg-white/85 px-3 text-sm font-bold text-ink shadow-soft"
          title="Барлық тесттерде жиналған ұпай"
        >
          <Star className="size-4 text-gold" fill="currentColor" />
          {stats.totalPoints}
          <span className="hidden font-semibold text-ink-soft sm:inline">ұпай</span>
        </span>
        <Link
          href="/settings"
          aria-label={settings.name ? `Профиль: ${settings.name}` : "Профиль баптаулары"}
          className="grid size-10 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-sky font-display text-sm font-black text-white shadow-glow"
        >
          {settings.name ? settings.name.trim().charAt(0).toUpperCase() : <User className="size-5" />}
        </Link>
      </div>
    </div>
  );
}
