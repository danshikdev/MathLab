import type { AssetKey } from "./types";
import { gradeOf, type Grade } from "./quiz-engine";

// Formatted by hand: many browsers ship without Kazakh (kk) date locale data.
const MONTHS_KK = ["қаңтар", "ақпан", "наурыз", "сәуір", "мамыр", "маусым", "шілде", "тамыз", "қыркүйек", "қазан", "қараша", "желтоқсан"];
const pad = (n: number) => String(n).padStart(2, "0");

export const formatDate = (iso: string) => {
  const d = new Date(iso);
  return `${d.getDate()} ${MONTHS_KK[d.getMonth()]}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export const OPTION_LETTERS = ["A", "B", "C", "D"] as const;

export const GRADE_COPY: Record<Grade, { title: string; message: string; medal?: AssetKey; art: AssetKey }> = {
  perfect: {
    title: "Керемет!",
    message: "Барлық жауап дұрыс. Сіз бұл тақырыпты жақсы меңгергенсіз!",
    medal: "medal-gold",
    art: "trophy-laurel",
  },
  great: {
    title: "Өте жақсы!",
    message: "Тамаша нәтиже. Қатені талдап, келесі жолы толық ұпай жинаңыз.",
    medal: "medal-silver",
    art: "mascot-celebrating",
  },
  good: {
    title: "Жақсы!",
    message: "Негізі дұрыс. Түсіндірмелерді қарап, тағы бір рет жаттығыңыз.",
    medal: "medal-bronze",
    art: "mascot-celebrating",
  },
  fair: {
    title: "Жаман емес",
    message: "Тақырыпты қайталап, тестті қайта тапсырып көріңіз.",
    art: "mascot-study",
  },
  retry: {
    title: "Тағы байқап көріңіз",
    message: "Түсіндірмелерді мұқият оқыңыз — келесі әрекет әлдеқайда жақсы болады.",
    art: "mascot-study",
  },
};

export const gradeCopy = (percentage: number) => GRADE_COPY[gradeOf(percentage)];

/** Kazakh plural-free count helper: "5 сұрақ". */
export const count = (n: number, noun: string) => `${n} ${noun}`;
