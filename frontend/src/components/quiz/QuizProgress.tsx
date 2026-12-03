"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Star } from "lucide-react";
import type { AnswerRecord } from "@/lib/types";
import { cn } from "@/lib/cn";

interface QuizProgressProps {
  index: number;
  total: number;
  answers: AnswerRecord[];
  score: number;
}

/** "Сұрақ 2 / 5", segmented progress bar coloured by outcome, and the live score. */
export function QuizProgress({ index, total, answers, score }: QuizProgressProps) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
      <p className="font-display text-base font-extrabold text-ink" aria-live="polite">
        Сұрақ <span className="text-brand-600">{index + 1}</span> / {total}
      </p>

      <div
        className="order-3 flex basis-full gap-1.5 sm:order-none sm:basis-auto sm:flex-1"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={total}
        aria-valuenow={answers.length}
        aria-label="Тест барысы"
      >
        {Array.from({ length: total }, (_, i) => {
          const a = answers[i];
          const state = a ? (a.isCorrect ? "correct" : "wrong") : i === index ? "current" : "todo";
          return (
            <div key={i} className="relative h-2.5 flex-1 overflow-hidden rounded-full bg-brand-100">
              <motion.div
                initial={false}
                animate={{ width: state === "todo" ? "0%" : "100%" }}
                transition={{ duration: 0.45, ease: "easeOut" }}
                className={cn(
                  "absolute inset-y-0 left-0 rounded-full",
                  state === "correct" && "bg-success",
                  state === "wrong" && "bg-danger",
                  state === "current" && "bg-gradient-to-r from-brand-500 to-sky",
                )}
                style={{ width: state === "todo" ? "0%" : "100%" }}
              />
            </div>
          );
        })}
      </div>

      <div className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3.5 py-1.5 font-display font-extrabold text-ink ring-1 ring-amber-200 sm:ml-0">
        <Star className="size-4 text-gold" fill="currentColor" />
        Ұпай:
        <span className="relative inline-block min-w-[1ch] text-center">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={score}
              data-testid="score"
              initial={{ y: -14, opacity: 0, scale: 1.4 }}
              animate={{ y: 0, opacity: 1, scale: 1 }}
              exit={{ y: 14, opacity: 0 }}
              className="inline-block text-brand-700"
            >
              {score}
            </motion.span>
          </AnimatePresence>
        </span>
      </div>
    </div>
  );
}
