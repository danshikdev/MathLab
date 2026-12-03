"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronDown, Lightbulb } from "lucide-react";
import { Illustration } from "@/components/ui/Illustration";
import { MathText } from "@/components/ui/MathText";
import { OPTION_LETTERS } from "@/lib/format";
import type { Question } from "@/lib/types";
import { cn } from "@/lib/cn";

interface FeedbackPanelProps {
  question: Question;
  isCorrect: boolean;
  autoExplanation: boolean;
}

/** Immediate correct / incorrect feedback with the explanation of the right answer. */
export function FeedbackPanel({ question, isCorrect, autoExplanation }: FeedbackPanelProps) {
  const [open, setOpen] = useState(autoExplanation);
  const letter = OPTION_LETTERS[question.correctIndex];

  return (
    <motion.div
      role="status"
      aria-live="assertive"
      data-testid="feedback"
      data-result={isCorrect ? "correct" : "wrong"}
      initial={{ opacity: 0, y: 16, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      className={cn(
        "overflow-hidden rounded-3xl border-2 p-4 sm:p-5",
        isCorrect ? "border-success/30 bg-success-soft/70" : "border-danger/25 bg-danger-soft/70",
      )}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
        <Illustration
          name={isCorrect ? "feedback-correct-badge" : "feedback-wrong-badge"}
          alt={isCorrect ? "Дұрыс!" : "Қате!"}
          className="w-40 shrink-0 sm:w-44"
          sizes="176px"
        />
        <div className="flex-1">
          <p className={cn("font-display text-lg font-extrabold", isCorrect ? "text-success" : "text-danger")}>
            {isCorrect ? "Жарайсыз! +1 ұпай" : "Бұл жолы 0 ұпай"}
          </p>
          <p className="mt-0.5 text-[15px] text-ink-soft">
            Дұрыс жауап: <b className="font-display text-ink">{letter}</b> — <MathText bigFractions text={question.options[question.correctIndex]} className="font-bold text-ink" />
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-2xl bg-white/85 p-4 ring-1 ring-black/5">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex w-full items-center gap-2 text-left font-display text-[15px] font-extrabold text-brand-700"
        >
          <Lightbulb className="size-5 text-gold" fill="currentColor" />
          Түсіндірме
          <ChevronDown className={cn("ml-auto size-5 transition-transform", open && "rotate-180")} />
        </button>
        {open && (
          <motion.p
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="mt-2 leading-relaxed text-ink"
            data-testid="explanation"
          >
            <MathText text={question.explanation} />
          </motion.p>
        )}
      </div>
    </motion.div>
  );
}
