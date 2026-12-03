"use client";

import { ArrowRight, Award, ClipboardList, RotateCcw, Star, TrendingUp } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Illustration } from "@/components/ui/Illustration";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { DEFAULT_TEST_ID } from "@/data/tests";
import { formatDate, gradeCopy } from "@/lib/format";
import { computeStats, useResults } from "@/lib/storage/results-repository";
import type { LucideIcon } from "lucide-react";

function StatTile({ icon: Icon, label, value, tint }: { icon: LucideIcon; label: string; value: string; tint: string }) {
  return (
    <div className="card flex items-center gap-3 p-3.5 sm:p-4">
      <span className={`grid size-10 shrink-0 sm:size-11 place-items-center rounded-2xl ${tint}`}>
        <Icon className="size-5" strokeWidth={2.4} />
      </span>
      <div className="min-w-0">
        <div className="font-display text-2xl font-black leading-none text-ink">{value}</div>
        <div className="mt-1 text-xs font-semibold leading-tight text-muted">{label}</div>
      </div>
    </div>
  );
}

export function StatsOverview() {
  const results = useResults();
  const stats = computeStats(results);
  const latest = results[0];

  return (
    <section className="grid gap-4 lg:grid-cols-[1.35fr_1fr]">
      {/* Latest result */}
      <div className="card relative overflow-hidden p-5 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-black text-ink">Соңғы нәтиже</h2>
          {latest && <span className="text-xs font-semibold text-muted">{formatDate(latest.finishedAt)}</span>}
        </div>

        {latest ? (
          <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
            <ProgressRing value={latest.percentage} size={128} stroke={11} label="Нәтиже" tone={latest.percentage >= 60 ? "success" : "brand"} />
            <div className="flex-1 text-center sm:text-left">
              <p className="text-sm font-semibold text-muted">{latest.testTitle}</p>
              <p className="mt-1 font-display text-4xl font-black text-navy-800">
                {latest.score}
                <span className="text-brand-400"> / {latest.maxScore}</span>
              </p>
              <p className="mt-1 text-sm font-semibold text-ink-soft">{gradeCopy(latest.percentage).title}</p>
              <div className="mt-4 flex flex-wrap justify-center gap-2 sm:justify-start">
                <ButtonLink href="/results" variant="secondary" iconRight={<ArrowRight className="size-4" />}>
                  Талдауды көру
                </ButtonLink>
                <ButtonLink href={`/tests/${latest.testId}`} variant="ghost" icon={<RotateCcw className="size-4" />}>
                  Қайта тапсыру
                </ButtonLink>
              </div>
            </div>
            {gradeCopy(latest.percentage).medal && (
              <Illustration name={gradeCopy(latest.percentage).medal!} className="hidden w-20 sm:block" sizes="80px" />
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-left">
            <Illustration name="mascot-study" className="w-24 sm:w-28" sizes="112px" />
            <div>
              <p className="font-display text-lg font-extrabold text-ink">Әзірге нәтиже жоқ</p>
              <p className="mt-1 text-sm text-muted">Алғашқы тестті тапсырыңыз — нәтижеңіз осында көрсетіледі.</p>
              <ButtonLink href={`/tests/${DEFAULT_TEST_ID}`} className="mt-4" iconRight={<ArrowRight className="size-4" />}>
                Алғашқы тест
              </ButtonLink>
            </div>
          </div>
        )}
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4">
        <StatTile icon={ClipboardList} label="Тапсырылған тест" value={String(stats.attempts)} tint="bg-brand-100 text-brand-600" />
        <StatTile icon={Star} label="Жалпы ұпай" value={String(stats.totalPoints)} tint="bg-amber-100 text-amber-600" />
        <StatTile icon={TrendingUp} label="Орташа нәтиже" value={`${stats.averagePercentage}%`} tint="bg-cyan-soft text-cyan-700" />
        <StatTile icon={Award} label="Ең жақсы нәтиже" value={`${stats.bestPercentage}%`} tint="bg-success-soft text-success" />
      </div>
    </section>
  );
}
