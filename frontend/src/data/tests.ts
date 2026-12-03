import type { TestDefinition } from "@/lib/types";

/** Business rule: every test attempt contains ten questions. */
export const QUESTIONS_PER_TEST = 10;

export const TESTS: TestDefinition[] = [
  {
    id: "mixed",
    title: "Аралас тест",
    description: "Барлық бес тақырыптан кездейсоқ 10 сұрақ",
    topicIds: ["arithmetic", "fractions", "equations", "geometry", "functions"],
    questionsPerAttempt: QUESTIONS_PER_TEST,
    image: "laptop",
    status: "available",
    featured: true,
  },
  {
    id: "arithmetic",
    title: "Арифметика",
    description: "Амалдар реті, пайыз және бүтін сандар",
    topicIds: ["arithmetic"],
    questionsPerAttempt: QUESTIONS_PER_TEST,
    image: "topic-arithmetic",
    status: "available",
  },
  {
    id: "fractions",
    title: "Бөлшектер",
    description: "Қосу, көбейту, қысқарту және салыстыру",
    topicIds: ["fractions"],
    questionsPerAttempt: QUESTIONS_PER_TEST,
    image: "topic-fractions",
    status: "available",
  },
  {
    id: "equations",
    title: "Теңдеулер",
    description: "Бір айнымалысы бар қарапайым теңдеулер",
    topicIds: ["equations"],
    questionsPerAttempt: QUESTIONS_PER_TEST,
    image: "topic-equations",
    status: "available",
  },
  {
    id: "geometry",
    title: "Геометрия",
    description: "Периметр, аудан, бұрыштар және шеңбер",
    topicIds: ["geometry"],
    questionsPerAttempt: QUESTIONS_PER_TEST,
    image: "topic-geometry",
    status: "available",
  },
  {
    id: "functions",
    title: "Функциялар",
    description: "Сызықтық функция, графиктер және парабола",
    topicIds: ["functions"],
    questionsPerAttempt: QUESTIONS_PER_TEST,
    image: "topic-functions",
    status: "available",
  },
];

export const DEFAULT_TEST_ID = "mixed";
export const getTest = (id: string) => TESTS.find((t) => t.id === id);
