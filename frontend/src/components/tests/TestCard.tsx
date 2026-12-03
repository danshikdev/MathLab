"use client";

import { motion } from "framer-motion";
import { ArrowRight, Clock, Lock, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Illustration } from "@/components/ui/Illustration";
import { getTopic } from "@/data/topics";
import type { AttemptResult, TestDefinition } from "@/lib/types";
import { cn } from "@/lib/cn";

export function bestFor(results: AttemptResult[], testId: string) {
  const mine = results.filter((r) => r.testId === testId);
  return mine.length ? Math.max(...mine.map((r) => r.percentage)) : null;
}

export function TestCard({ test, best, index = 0 }: { test: TestDefinition; best: number | null; index?: number }) {
  const available = test.status === "available";
  const accent = test.topicIds.length === 1 ? getTopic(test.topicIds[0]).accent : "from-brand-100 to-cyan-soft";

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 * index }}
      className={cn("card flex flex-col p-5", !available && "bg-white/60")}
      data-testid={`test-card-${test.id}`}
    >
      <div className="flex items-start gap-4">
        <div className={cn("grid size-[72px] shrink-0 place-items-center rounded-2xl bg-gradient-to-br", accent)}>
          <Illustration name={test.image} className={cn("max-h-[64%] w-auto max-w-[68%]", !available && "opacity-60 grayscale-[40%]")} sizes="72px" />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-lg font-black text-ink">{test.title}</h3>
            {!available && <Badge tone="muted" icon={<Clock className="size-3" />}>Жақында</Badge>}
          </div>
          <p className="mt-1 text-sm leading-snug text-muted">{test.description}</p>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2 text-xs font-bold text-ink-soft">
        <span className="rounded-full bg-brand-50 px-2.5 py-1">{test.questionsPerAttempt} сұрақ</span>
        <span className="rounded-full bg-brand-50 px-2.5 py-1">~{test.questionsPerAttempt} минут</span>
        {best !== null && (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-amber-700">
            <Trophy className="size-3.5" /> Үздік: {best}%
          </span>
        )}
      </div>

      <div className="mt-5 flex-1" />
      {available ? (
        <ButtonLink href={`/tests/${test.id}`} className="w-full" iconRight={<ArrowRight className="size-4" />}>
          Бастау
        </ButtonLink>
      ) : (
        <span className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-brand-200 text-sm font-bold text-muted">
          <Lock className="size-4" /> Сұрақтар дайындалуда
        </span>
      )}
    </motion.article>
  );
}
