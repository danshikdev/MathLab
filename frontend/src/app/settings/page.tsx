"use client";

import { useState } from "react";
import { RotateCcw, Trash2, User } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Illustration } from "@/components/ui/Illustration";
import { PageHeader } from "@/components/ui/SectionHeader";
import { resultsRepository, useResults } from "@/lib/storage/results-repository";
import { resetSettings, useSettings, type Settings } from "@/lib/storage/settings-store";
import { cn } from "@/lib/cn";

function Toggle({ checked, onChange, label, hint }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint: string }) {
  return (
    <label className="flex cursor-pointer items-center gap-4 rounded-2xl px-1 py-3">
      <span className="flex-1">
        <span className="block font-bold text-ink">{label}</span>
        <span className="block text-sm text-muted">{hint}</span>
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={cn("relative h-8 w-14 shrink-0 rounded-full transition-colors", checked ? "bg-brand-600" : "bg-slate-300")}
      >
        <span className={cn("absolute top-1 size-6 rounded-full bg-white shadow transition-all", checked ? "left-7" : "left-1")} />
      </button>
    </label>
  );
}

export default function SettingsPage() {
  const [settings, update] = useSettings();
  const results = useResults();
  const [confirmClear, setConfirmClear] = useState(false);

  const toggles: Array<{ key: keyof Settings; label: string; hint: string }> = [
    { key: "animations", label: "Анимациялар", hint: "Бет ауысулары мен иллюстрациялардың қозғалысы" },
    { key: "autoExplanation", label: "Түсіндірмені бірден көрсету", hint: "Жауапты тексергеннен кейін шешім автоматты ашылады" },
    { key: "keyboardHints", label: "Пернетақта кеңестері", hint: "Тест кезінде 1–4 және Enter пернелерін көрсету" },
  ];

  return (
    <div className="space-y-6">
      <PageHeader title="Баптаулар" subtitle="Профиль, оқу параметрлері және деректер." />

      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        <div className="space-y-6">
          <section className="card p-5 sm:p-6">
            <h2 className="mb-4 flex items-center gap-2 text-lg font-black text-ink">
              <User className="size-5 text-brand-600" /> Профиль
            </h2>
            <label htmlFor="name" className="text-sm font-bold text-ink-soft">
              Есіміңіз
            </label>
            <input
              id="name"
              value={settings.name}
              maxLength={30}
              onChange={(e) => update({ name: e.target.value })}
              placeholder="Мысалы, Айгерім"
              className="mt-1.5 h-12 w-full rounded-2xl border-2 border-brand-100 bg-white px-4 font-semibold text-ink outline-none transition focus:border-brand-500 focus:shadow-[0_0_0_4px_rgb(132_99_244_/_0.15)]"
            />
            <p className="mt-2 text-xs text-muted">Басты беттегі сәлемдесуде көрсетіледі.</p>
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="mb-2 text-lg font-black text-ink">Оқу параметрлері</h2>
            <div className="divide-y divide-brand-100">
              {toggles.map((t) => (
                <Toggle
                  key={t.key}
                  label={t.label}
                  hint={t.hint}
                  checked={Boolean(settings[t.key])}
                  onChange={(v) => update({ [t.key]: v } as Partial<Settings>)}
                />
              ))}
            </div>
            <Button variant="ghost" className="mt-2 -ml-2" onClick={resetSettings} icon={<RotateCcw className="size-4" />}>
              Әдепкі баптаулар
            </Button>
          </section>

          <section className="card p-5 sm:p-6">
            <h2 className="mb-1 text-lg font-black text-ink">Деректер</h2>
            <p className="text-sm text-muted">
              Сақталған әрекеттер: <b className="text-ink">{results.length}</b>. Нәтижелер тек осы браузерде сақталады.
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {!confirmClear ? (
                <Button variant="secondary" disabled={results.length === 0} onClick={() => setConfirmClear(true)} icon={<Trash2 className="size-4 text-danger" />}>
                  Тарихты тазалау
                </Button>
              ) : (
                <>
                  <Button
                    className="bg-none bg-danger text-white shadow-none hover:bg-red-600"
                    onClick={() => {
                      resultsRepository.clear();
                      setConfirmClear(false);
                    }}
                    icon={<Trash2 className="size-4" />}
                  >
                    Иә, барлығын өшіру
                  </Button>
                  <Button variant="ghost" onClick={() => setConfirmClear(false)}>
                    Болдырмау
                  </Button>
                </>
              )}
            </div>
          </section>
        </div>

        <aside className="card relative overflow-hidden p-6 text-center">
          <Illustration name="mascot-main" className="mx-auto w-36" sizes="144px" />
          <h2 className="mt-3 text-xl font-black text-navy-800">MathLab</h2>
          <p className="text-sm font-semibold text-brand-600">Нұсқа 1.0</p>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">Математикадан 5 тақырып бойынша интерактивті тесттер.</p>
        </aside>
      </div>
    </div>
  );
}
