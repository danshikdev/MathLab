"use client";

import { motion } from "framer-motion";
import { CircleCheck, CircleX, House, RotateCcw } from "lucide-react";
import type { ReactNode } from "react";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Illustration } from "@/components/ui/Illustration";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { formatDate, gradeCopy } from "@/lib/format";
import type { AttemptResult } from "@/lib/types";

interface ResultSummaryProps {
  result: AttemptResult;
  /** When provided, restart happens in place (quiz page). Otherwise links to the test. */
  onRestart?: () => void;
  extraActions?: ReactNode;
}

export function ResultSummary({ result, onRestart, extraActions }: ResultSummaryProps) {
  const copy = gradeCopy(result.percentage);
  const correct = result.answers.filter((a) => a.isCorrect).length;
  const wrong = result.answers.length - correct;

  return (
    <section
      data-testid="result-summary"
      className="relative overflow-hidden rounded-[32px] border border-white/80 bg-gradient-to-b from-brand-100 via-white to-white px-5 pb-6 pt-6 shadow-lift sm:px-8 sm:pb-8"
    >
      <div className="grid-paper pointer-events-none absolute inset-x-0 top-0 h-64 opacity-60 [mask-image:linear-gradient(black,transparent)]" />
      {/* light rays behind the illustration */}
      <div className="pointer-events-none absolute left-1/2 top-0 size-[420px] -translate-x-1/2 -translate-y-1/3 rounded-full bg-[radial-gradient(circle,rgb(255_255_255)_0%,rgb(220_212_255/0.6)_40%,transparent_70%)]" />

      <div className="relative flex flex-col items-center text-center">
        <motion.div
          initial={{ scale: 0.6, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 14 }}
          className="relative"
        >
          <Illustration name={copy.art} className="h-36 w-auto sm:h-44" priority sizes="220px" />
          {copy.medal && (
            <motion.div
              initial={{ rotate: -30, scale: 0, opacity: 0 }}
              animate={{ rotate: 0, scale: 1, opacity: 1 }}
              transition={{ delay: 0.45, type: "spring", stiffness: 260, damping: 12 }}
              className="absolute -right-12 bottom-0 sm:-right-16"
            >
              <Illustration name={copy.medal} className="w-14 sm:w-16" sizes="64px" />
            </motion.div>
          )}
        </motion.div>

        <div className="mt-3 rounded-full bg-gradient-to-r from-brand-700 via-brand-600 to-brand-500 px-7 py-2 font-display text-xl font-black text-white shadow-glow sm:text-2xl">
          Тест нәтижесі
        </div>
        <p className="mt-3 text-sm font-semibold text-muted">
          {result.testTitle} · {formatDate(result.finishedAt)}
        </p>
      </div>

      <div className="relative mx-auto mt-6 grid max-w-3xl grid-cols-2 items-center gap-3 rounded-3xl bg-white p-4 shadow-soft ring-1 ring-brand-100 sm:grid-cols-4 sm:gap-0 sm:p-5">
        <div className="text-center sm:border-r sm:border-brand-100">
          <div className="font-display text-4xl font-black text-navy-800 sm:text-5xl" data-testid="final-score">
            {result.score}
            <span className="text-brand-400">/{result.maxScore}</span>
          </div>
          <div className="mt-1 text-sm font-semibold text-muted">Жиналған ұпай</div>
        </div>
        <div className="flex justify-center sm:border-r sm:border-brand-100" data-testid="final-percentage" data-value={result.percentage}>
          <ProgressRing value={result.percentage} size={116} stroke={10} label="Нәтиже" tone={result.percentage >= 60 ? "success" : result.percentage >= 40 ? "gold" : "danger"} />
        </div>
        <div className="text-center sm:border-r sm:border-brand-100">
          <div className="inline-flex items-center gap-1.5 font-display text-3xl font-black text-success">
            <CircleCheck className="size-6" strokeWidth={2.6} />
            <span data-testid="correct-count">{correct}</span>
          </div>
          <div className="mt-1 text-sm font-semibold text-muted">Дұрыс жауап</div>
        </div>
        <div className="text-center">
          <div className="inline-flex items-center gap-1.5 font-display text-3xl font-black text-danger">
            <CircleX className="size-6" strokeWidth={2.6} />
            <span data-testid="wrong-count">{wrong}</span>
          </div>
          <div className="mt-1 text-sm font-semibold text-muted">Қате жауап</div>
        </div>
      </div>

      <div className="relative mt-5 text-center">
        <p className="font-display text-xl font-black text-ink">{copy.title}</p>
        <p className="mx-auto mt-1 max-w-md text-ink-soft">{copy.message}</p>
      </div>

      <div className="relative mt-6 flex flex-wrap justify-center gap-3">
        {onRestart ? (
          <Button size="lg" onClick={onRestart} icon={<RotateCcw className="size-5" />} data-testid="restart">
            Қайта орындау
          </Button>
        ) : (
          <ButtonLink size="lg" href={`/tests/${result.testId}`} icon={<RotateCcw className="size-5" />}>
            Қайта орындау
          </ButtonLink>
        )}
        <ButtonLink size="lg" variant="secondary" href="/" icon={<House className="size-5 text-brand-600" />}>
          Басты бетке
        </ButtonLink>
        {extraActions}
      </div>
    </section>
  );
}
