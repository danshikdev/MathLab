"use client";

import { CircleCheck, Play, Shuffle, Star, Target } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Illustration } from "@/components/ui/Illustration";
import { PageHeader, SectionHeader } from "@/components/ui/SectionHeader";
import { TestCard, bestFor } from "@/components/tests/TestCard";
import { TESTS } from "@/data/tests";
import { useResults } from "@/lib/storage/results-repository";

const RULES = [
  { icon: Target, text: "Әр тестте 10 сұрақ, әр сұрақта 4 нұсқа" },
  { icon: CircleCheck, text: "Тек бір жауап дұрыс" },
  { icon: Star, text: "Дұрыс жауап — 1 ұпай, қате — 0 ұпай" },
  { icon: Shuffle, text: "Әр әрекетте сұрақтар араласады" },
];

export default function TestsPage() {
  const results = useResults();
  const featured = TESTS.find((t) => t.featured)!;
  const others = TESTS.filter((t) => !t.featured);

  return (
    <div className="space-y-8">
      <PageHeader title="Тесттер" subtitle="Аралас тестті немесе нақты тақырыпты таңдаңыз. Нәтиже бірден есептеледі." />

      {/* Featured */}
      <section className="relative overflow-hidden rounded-[32px] bg-gradient-to-br from-navy-800 via-brand-700 to-brand-500 p-6 text-white shadow-lift sm:p-8">
        <div className="grid-paper-light pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -right-10 -top-10 size-72 rounded-full bg-cyan/30 blur-3xl" />
        <div className="relative grid items-center gap-6 md:grid-cols-[1.3fr_1fr]">
          <div>
            <span className="inline-flex rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-wider ring-1 ring-white/25">
              Ұсынылады
            </span>
            <h2 className="mt-3 text-3xl font-black sm:text-4xl">{featured.title}</h2>
            <p className="mt-2 max-w-md text-white/80">{featured.description}.</p>
            <ul className="mt-5 grid gap-2 sm:grid-cols-2">
              {RULES.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-2 text-sm font-semibold text-white/90">
                  <Icon className="mt-0.5 size-4 shrink-0 text-cyan-300" />
                  {text}
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <ButtonLink
                href={`/tests/${featured.id}`}
                size="lg"
                variant="secondary"
                className="!text-brand-700"
                icon={<Play className="size-5" fill="currentColor" />}
              >
                Тестті бастау
              </ButtonLink>
              {bestFor(results, featured.id) !== null && (
                <span className="text-sm font-bold text-white/80">Үздік нәтиже: {bestFor(results, featured.id)}%</span>
              )}
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[340px]">
            <Illustration name="laptop" className="w-full animate-float-slow drop-shadow-2xl" priority sizes="340px" />
            <Illustration name="clipboard" alt="" className="absolute -bottom-4 -right-2 w-[38%] animate-float drop-shadow-xl" sizes="130px" />
          </div>
        </div>
      </section>

      <section>
        <SectionHeader title="Тақырыптық тесттер" subtitle="Әр тақырып бойынша жеке тест" />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {others.map((t, i) => (
            <TestCard key={t.id} test={t} best={bestFor(results, t.id)} index={i} />
          ))}
        </div>
      </section>
    </div>
  );
}
