"use client";

import { motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { MathText } from "@/components/ui/MathText";
import { OPTION_LETTERS } from "@/lib/format";
import { cn } from "@/lib/cn";

export type OptionState = "idle" | "selected" | "correct" | "wrong" | "dimmed";

interface OptionButtonProps {
  index: number;
  text: string;
  state: OptionState;
  disabled: boolean;
  onSelect: () => void;
}

const styles: Record<OptionState, { box: string; letter: string }> = {
  idle: {
    box: "border-brand-100 bg-white hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-soft",
    letter: "bg-brand-50 text-brand-700",
  },
  selected: {
    box: "border-brand-500 bg-brand-50 shadow-[0_0_0_4px_rgb(132_99_244_/_0.18)]",
    letter: "bg-brand-600 text-white",
  },
  correct: {
    box: "border-success bg-success-soft shadow-[0_0_0_4px_rgb(25_164_99_/_0.15)]",
    letter: "bg-success text-white",
  },
  wrong: {
    box: "border-danger bg-danger-soft shadow-[0_0_0_4px_rgb(226_68_92_/_0.14)]",
    letter: "bg-danger text-white",
  },
  dimmed: { box: "border-brand-100/70 bg-white/70 opacity-60", letter: "bg-slate-100 text-muted" },
};

export function OptionButton({ index, text, state, disabled, onSelect }: OptionButtonProps) {
  const s = styles[state];
  return (
    <motion.button
      type="button"
      role="radio"
      aria-checked={state === "selected" || state === "correct" || state === "wrong"}
      data-state={state}
      data-option={OPTION_LETTERS[index]}
      disabled={disabled}
      onClick={onSelect}
      animate={state === "wrong" ? { x: [0, -7, 7, -4, 4, 0] } : state === "correct" ? { scale: [1, 1.03, 1] } : { x: 0, scale: 1 }}
      transition={{ duration: 0.45 }}
      className={cn(
        "group flex min-h-[68px] w-full items-center gap-4 rounded-2xl border-2 px-4 py-3 text-left transition-all duration-200 disabled:cursor-default",
        s.box,
      )}
    >
      <span className={cn("grid size-10 shrink-0 place-items-center rounded-xl font-display text-lg font-black transition-colors", s.letter)}>
        {state === "correct" ? <Check className="size-5" strokeWidth={3} /> : state === "wrong" ? <X className="size-5" strokeWidth={3} /> : OPTION_LETTERS[index]}
      </span>
      <MathText bigFractions text={text} className="flex-1 font-display text-xl font-bold text-ink" />
    </motion.button>
  );
}
