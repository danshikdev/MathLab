import { ArrowRight, Clock } from "lucide-react";
import { ButtonLink } from "@/components/ui/Button";
import { Illustration } from "@/components/ui/Illustration";
import { DEFAULT_TEST_ID, getTest } from "@/data/tests";
import { getTopic } from "@/data/topics";

/** Shown for tests whose questions are not written yet. */
export function ComingSoon({ testId }: { testId: string }) {
  const test = getTest(testId)!;
  const topic = getTopic(test.topicIds[0]);
  return (
    <div className="card mx-auto flex max-w-2xl flex-col items-center px-6 py-10 text-center">
      <Illustration name="mascot-study" className="w-36" sizes="144px" />
      <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-muted">
        <Clock className="size-3.5" /> Жақында
      </span>
      <h1 className="mt-3 text-3xl font-black text-navy-800">{test.title}</h1>
      <p className="mt-2 max-w-md text-ink-soft">
        Бұл тақырыптың сұрақтары әлі дайындалуда.
      </p>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        {topic.plannedSubtopics.map((s) => (
          <span key={s} className="rounded-full bg-brand-50 px-3 py-1 text-sm font-semibold text-brand-700">
            {s}
          </span>
        ))}
      </div>
      <ButtonLink href={`/tests/${DEFAULT_TEST_ID}`} className="mt-7" iconRight={<ArrowRight className="size-4" />}>
        Аралас тестті тапсыру
      </ButtonLink>
    </div>
  );
}
