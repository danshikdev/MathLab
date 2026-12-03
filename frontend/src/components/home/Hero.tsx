"use client";

import { motion } from "framer-motion";
import { Play, Shapes } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Illustration } from "@/components/ui/Illustration";
import { DEFAULT_TEST_ID } from "@/data/tests";
import { useSettings } from "@/lib/storage/settings-store";

export function Hero() {
  const [settings] = useSettings();
  const name = settings.name.trim();

  return (
    <section className="relative overflow-hidden rounded-[32px] border border-white/80 bg-gradient-to-br from-white via-brand-50 to-brand-100 shadow-lift">
      <div className="grid-paper pointer-events-none absolute inset-0 opacity-70" />
      <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-cyan/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 left-1/3 size-96 rounded-full bg-brand-400/20 blur-3xl" />

      <div className="relative grid items-center gap-4 px-6 pb-0 pt-8 sm:px-10 md:grid-cols-[1.15fr_1fr] md:pt-10 lg:px-12">
        <div className="pb-6 md:pb-14">
          <motion.p
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/90 px-3.5 py-1.5 text-sm font-bold text-brand-700 shadow-soft"
          >
            <span className="size-2 rounded-full bg-success" />
            {name ? `Сәлем, ${name}!` : "Қош келдіңіз!"}
          </motion.p>

          <h1 className="font-display text-5xl font-black leading-[0.95] tracking-tight sm:text-6xl lg:text-7xl">
            <span className="bg-gradient-to-r from-navy-800 via-brand-700 to-brand-500 bg-clip-text text-transparent">Math</span>
            <span className="bg-gradient-to-r from-brand-500 to-sky bg-clip-text text-transparent">Lab</span>
          </h1>
          <p className="mt-4 max-w-md text-lg font-semibold leading-snug text-ink-soft sm:text-xl">
            Математиканы үйренудің интерактивті ортасы
          </p>
          <p className="mt-2 max-w-md text-[15px] leading-relaxed text-muted">
            10 сұрақтан тұратын тест, әр жауапты бірден тексеру және түсінікті шешімдер.
          </p>

          <div className="mt-7 flex flex-wrap gap-3">
            <ButtonLink href={`/tests/${DEFAULT_TEST_ID}`} size="lg" icon={<Play className="size-5" fill="currentColor" />}>
              Тестті бастау
            </ButtonLink>
            <ButtonLink href="/topics" size="lg" variant="secondary" icon={<Shapes className="size-5 text-brand-600" />}>
              Тақырыптар
            </ButtonLink>
          </div>
        </div>

        {/* Illustration cluster */}
        <div className="relative mx-auto h-[280px] w-full max-w-[420px] sm:h-[340px] md:h-[400px]">
          <motion.div
            initial={{ opacity: 0, scale: 0.92, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 140, damping: 16, delay: 0.1 }}
            className="absolute bottom-0 left-1/2 w-[62%] -translate-x-1/2 sm:w-[66%]"
          >
            <div className="animate-float">
              <Illustration name="mascot-main" priority className="w-full drop-shadow-[0_24px_30px_rgba(76,52,196,0.25)]" />
            </div>
          </motion.div>

          <Illustration name="open-book" alt="" className="absolute right-0 top-6 w-[30%] animate-float-slow [animation-delay:-2s]" sizes="140px" />
          <Illustration name="books-pencil" alt="" className="absolute bottom-6 left-0 w-[24%] animate-float-slow [animation-delay:-4s]" sizes="110px" />
          <Illustration name="op-plus" alt="" className="absolute left-[6%] top-[12%] w-9 animate-float [animation-delay:-1s] sm:w-11" sizes="44px" />
          <Illustration name="op-divide" alt="" className="absolute right-[4%] bottom-[30%] w-8 animate-float [animation-delay:-3s] sm:w-10" sizes="40px" />
          <Illustration name="op-times" alt="" className="absolute left-[22%] top-0 w-7 animate-float-slow [animation-delay:-5s] sm:w-8" sizes="32px" />
        </div>
      </div>

      <Illustration name="decorative-banner" alt="" className="relative -mt-6 w-full opacity-90" sizes="100vw" />
    </section>
  );
}
