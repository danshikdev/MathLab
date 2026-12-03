"use client";

import { useState } from "react";
import { Check, ChevronDown, Lightbulb, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Illustration } from "@/components/ui/Illustration";
import { MathText } from "@/components/ui/MathText";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { getQuestion } from "@/data/questions";
import { getTopic } from "@/data/topics";
import { OPTION_LETTERS } from "@/lib/format";
import type { AnswerRecord } from "@/lib/types";
import { cn } from "@/lib/cn";

function ReviewItem({ answer, n }: { answer: AnswerRecord; n: number }) {
  const [open, setOpen] = useState(!answer.isCorrect);
  // Server results carry the question text; the offline demo looks it up locally.
  const local = getQuestion(answer.questionId);
  const q = answer.prompt && answer.options && answer.topicId
    ? { prompt: answer.prompt, options: answer.options, topicId: answer.topicId, explanation: answer.explanation ?? "", correctIndex: answer.correctIndex }
    : local;
  if (!q) return null; // question removed from the bank since the attempt
  const topic = getTopic(q.topicId);

  return (
    <li className={cn("card overflow-hidden border-l-[6px] p-0", answer.isCorrect ? "border-l-success" : "border-l-danger")} data-testid="review-item">
      <div className="flex items-start gap-3 p-4 sm:gap-4 sm:p-5">
        <span
          className={cn(
            "grid size-9 shrink-0 place-items-center rounded-xl text-white",
            answer.isCorrect ? "bg-success" : "bg-danger",
          )}
          aria-label={answer.isCorrect ? "Дұрыс" : "Қате"}
        >
          {answer.isCorrect ? <Check className="size-5" strokeWidth={3} /> : <X className="size-5" strokeWidth={3} />}
        </span>
        <div className="min-w-0 flex-1">
          <div className="mb-1 flex flex-wrap items-center gap-2 text-xs font-bold text-muted">
            <span>{n}-сұрақ</span>
            <Badge tone="brand">{topic.title}</Badge>
            <Badge tone={answer.isCorrect ? "success" : "danger"}>{answer.isCorrect ? "+1 ұпай" : "0 ұпай"}</Badge>
          </div>
          <MathText text={q.prompt} className="font-display text-lg font-extrabold text-ink" />

          <div className="mt-3 grid gap-2 sm:grid-cols-2">
            <div className={cn("rounded-xl px-3 py-2 text-sm", answer.isCorrect ? "bg-success-soft" : "bg-danger-soft")}>
              <span className="font-semibold text-muted">Сіздің жауабыңыз: </span>
              <b className={answer.isCorrect ? "text-success" : "text-danger"}>{OPTION_LETTERS[answer.selectedIndex]}</b>{" "}
              <MathText bigFractions text={q.options[answer.selectedIndex]} className="font-bold text-ink" />
            </div>
            {!answer.isCorrect && (
              <div className="rounded-xl bg-success-soft px-3 py-2 text-sm">
                <span className="font-semibold text-muted">Дұрыс жауап: </span>
                <b className="text-success">{OPTION_LETTERS[q.correctIndex]}</b> <MathText bigFractions text={q.options[q.correctIndex]} className="font-bold text-ink" />
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            className="mt-3 inline-flex items-center gap-1.5 text-sm font-bold text-brand-600 hover:text-brand-800"
          >
            <Lightbulb className="size-4" />
            Түсіндірме
            <ChevronDown className={cn("size-4 transition-transform", open && "rotate-180")} />
          </button>
          {open && (
            <p className="mt-2 rounded-xl bg-brand-50 px-3 py-2.5 text-[15px] leading-relaxed text-ink">
              <MathText text={q.explanation} />
            </p>
          )}
        </div>
      </div>
    </li>
  );
}

export function AnswerReview({ answers }: { answers: AnswerRecord[] }) {
  return (
    <section>
      <SectionHeader
        title="Жауаптарды талдау"
        subtitle="Әр сұрақ бойынша сіздің жауабыңыз бен дұрыс шешім"
        action={<Illustration name="open-book" className="hidden w-20 sm:block" sizes="80px" />}
      />
      <ol className="space-y-3">
        {answers.map((a, i) => (
          <ReviewItem key={a.questionId} answer={a} n={i + 1} />
        ))}
      </ol>
    </section>
  );
}
