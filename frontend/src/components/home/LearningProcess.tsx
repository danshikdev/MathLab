import { Illustration } from "@/components/ui/Illustration";
import { SectionHeader } from "@/components/ui/SectionHeader";
import type { AssetKey } from "@/lib/types";

const STEPS: Array<{ image: AssetKey; title: string; text: string }> = [
  { image: "target", title: "Тақырыпты таңдаңыз", text: "Аралас тест немесе нақты тақырып бойынша жаттығу." },
  { image: "clipboard", title: "10 сұраққа жауап беріңіз", text: "Әр сұрақта төрт нұсқа, тек біреуі дұрыс." },
  { image: "open-book", title: "Бірден тексеріңіз", text: "Жауапты тексеріп, дұрыс шешімнің түсіндірмесін оқыңыз." },
  { image: "stats-bars", title: "Нәтижені бақылаңыз", text: "Ұпай, пайыз және жауаптарды талдау сақталады." },
];

export function LearningProcess() {
  return (
    <section>
      <SectionHeader title="Оқу қалай өтеді?" subtitle="Төрт қарапайым қадам — бір тест шамамен 10 минут" />
      <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
        {STEPS.map((s, i) => (
          <li key={s.title} className="card relative flex items-center gap-4 p-4 lg:flex-col lg:items-start lg:p-5">
            <span className="absolute right-4 top-4 grid size-7 place-items-center rounded-full bg-brand-100 font-display text-sm font-black text-brand-700">
              {i + 1}
            </span>
            <div className="grid size-20 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-brand-50 to-cyan-soft lg:size-24">
              <Illustration name={s.image} className="max-h-[78%] w-auto max-w-[78%]" sizes="96px" />
            </div>
            <div>
              <h3 className="pr-8 text-[15px] font-extrabold leading-tight text-ink lg:pr-0">{s.title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted">{s.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
