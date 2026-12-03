import type { Metadata } from "next";
import { ArrowRight, CircleCheck, Clock } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { ButtonLink } from "@/components/ui/Button";
import { Illustration } from "@/components/ui/Illustration";
import { PageHeader } from "@/components/ui/SectionHeader";
import { QUESTIONS } from "@/data/questions";
import { TOPICS } from "@/data/topics";
import { cn } from "@/lib/cn";

export const metadata: Metadata = { title: "Тақырыптар" };

export default function TopicsPage() {

  return (
    <div className="space-y-6">
      <PageHeader title="Тақырыптар" subtitle={`Математиканың бес негізгі бөлімі · барлығы ${QUESTIONS.length} сұрақ`} />

      <div className="grid gap-4 md:grid-cols-2">
        {TOPICS.map((t) => {
          const n = QUESTIONS.filter((q) => q.topicId === t.id).length;
          const isAvailable = t.status === "available";
          return (
            <article
              key={t.id}
              id={t.id}
              className={cn("card group flex scroll-mt-6 gap-4 p-5 transition-shadow hover:shadow-lift sm:gap-5", !isAvailable && "bg-white/60")}
            >
              <div className={cn("grid size-24 shrink-0 place-items-center rounded-3xl bg-gradient-to-br sm:size-28", t.accent)}>
                <Illustration
                  name={t.image}
                  className={cn("max-h-[62%] w-auto max-w-[66%] transition-transform duration-300 group-hover:scale-110", !isAvailable && "opacity-60 grayscale-[40%]")}
                  sizes="112px"
                />
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-xl font-black text-ink">{t.title}</h2>
                  {isAvailable ? (
                    <Badge tone="success" icon={<CircleCheck className="size-3" />}>
                      {n} сұрақ
                    </Badge>
                  ) : (
                    <Badge tone="muted" icon={<Clock className="size-3" />}>
                      Жақында
                    </Badge>
                  )}
                </div>
                <p className="mt-1 text-sm text-muted">{t.description}</p>

                <p className="mt-3 text-xs font-bold uppercase tracking-wider text-brand-400">
                  Бөлімдер
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {t.plannedSubtopics.map((s) => (
                    <span key={s} className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-semibold text-ink-soft">
                      {s}
                    </span>
                  ))}
                </div>

                <div className="mt-4 flex-1" />
                {isAvailable ? (
                  <ButtonLink href={`/tests/${t.id}`} className="self-start" iconRight={<ArrowRight className="size-4" />}>
                    Тестті бастау
                  </ButtonLink>
                ) : (
                  <span className="self-start text-sm font-semibold text-muted">Сұрақтар дайындалуда</span>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
