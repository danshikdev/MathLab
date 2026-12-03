"use client";

import { useState } from "react";
import { ArrowRight, History } from "lucide-react";
import { AnswerReview } from "@/components/results/AnswerReview";
import { ResultSummary } from "@/components/results/ResultSummary";
import { ButtonLink } from "@/components/ui/Button";
import { Illustration } from "@/components/ui/Illustration";
import { PageHeader, SectionHeader } from "@/components/ui/SectionHeader";
import { DEFAULT_TEST_ID } from "@/data/tests";
import { formatDate } from "@/lib/format";
import { useResults } from "@/lib/storage/results-repository";
import { cn } from "@/lib/cn";

export default function ResultsPage() {
  const results = useResults();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = results.find((r) => r.id === selectedId) ?? results[0];

  if (!selected) {
    return (
      <div>
        <PageHeader title="Нәтижелер" />
        <div className="card mx-auto flex max-w-xl flex-col items-center px-6 py-12 text-center">
          <Illustration name="mascot-study" className="w-36" sizes="144px" />
          <h2 className="mt-4 text-2xl font-black text-navy-800">Әзірге нәтиже жоқ</h2>
          <p className="mt-2 text-ink-soft">Тест тапсырғаннан кейін мұнда ұпай, пайыз және жауаптарды талдау пайда болады.</p>
          <ButtonLink href={`/tests/${DEFAULT_TEST_ID}`} className="mt-6" size="lg" iconRight={<ArrowRight className="size-5" />}>
            Тестті бастау
          </ButtonLink>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader title="Нәтижелер" subtitle="Соңғы тест нәтижесі, жауаптарды талдау және тапсыру тарихы." />

      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className="min-w-0 space-y-8">
          <ResultSummary key={selected.id} result={selected} />
          <AnswerReview answers={selected.answers} />
        </div>

        <aside className="lg:sticky lg:top-6 lg:self-start">
          <SectionHeader title="Тарих" subtitle={`${results.length} әрекет`} />
          <ul className="card max-h-[560px] divide-y divide-brand-100 overflow-auto p-2" data-testid="history">
            {results.map((r) => (
              <li key={r.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(r.id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-2xl px-3 py-3 text-left transition-colors",
                    r.id === selected.id ? "bg-brand-50" : "hover:bg-brand-50/60",
                  )}
                >
                  <span
                    className={cn(
                      "grid size-11 shrink-0 place-items-center rounded-xl font-display text-sm font-black",
                      r.percentage >= 80 ? "bg-success-soft text-success" : r.percentage >= 40 ? "bg-amber-100 text-amber-700" : "bg-danger-soft text-danger",
                    )}
                  >
                    {r.score}/{r.maxScore}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-ink">{r.testTitle}</span>
                    <span className="block text-xs text-muted">{formatDate(r.finishedAt)}</span>
                  </span>
                  <span className="font-display text-sm font-black text-brand-700">{r.percentage}%</span>
                </button>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex items-center gap-1.5 px-1 text-xs text-muted">
            <History className="size-3.5" /> Тарих осы құрылғыда сақталады.
          </p>
        </aside>
      </div>
    </div>
  );
}
