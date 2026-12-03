import type { Topic, TopicId } from "@/lib/types";

export const TOPICS: Topic[] = [
  {
    id: "arithmetic",
    title: "Арифметика",
    description: "Амалдар реті, пайыз, бүтін сандар",
    image: "topic-arithmetic",
    status: "available",
    accent: "from-brand-100 to-cyan-soft",
    plannedSubtopics: ["Амалдар реті", "Дәреже", "Пайыздар", "Бүтін сандар", "ЕКОЕ"],
  },
  {
    id: "fractions",
    title: "Бөлшектер",
    description: "Жай бөлшектер, қысқарту, амалдар",
    image: "topic-fractions",
    status: "available",
    accent: "from-pink-100 to-brand-100",
    plannedSubtopics: ["Қысқарту", "Қосу және азайту", "Көбейту және бөлу", "Аралас сандар", "Ондық бөлшектер"],
  },
  {
    id: "equations",
    title: "Теңдеулер",
    description: "Бір айнымалысы бар теңдеулер",
    image: "topic-equations",
    status: "available",
    accent: "from-brand-100 to-brand-200",
    plannedSubtopics: ["Сызықтық теңдеулер", "Жақшалы теңдеулер", "Квадрат түбір", "Мәтінді есептер"],
  },
  {
    id: "geometry",
    title: "Геометрия",
    description: "Фигуралар, периметр, аудан",
    image: "topic-geometry",
    status: "available",
    accent: "from-amber-50 to-brand-100",
    plannedSubtopics: ["Периметр", "Аудан", "Бұрыштар", "Шеңбер", "Пифагор теоремасы"],
  },
  {
    id: "functions",
    title: "Функциялар",
    description: "Графиктер және тәуелділіктер",
    image: "topic-functions",
    status: "available",
    accent: "from-cyan-soft to-brand-100",
    plannedSubtopics: ["Сызықтық функция", "Графиктер", "Анықталу облысы", "Парабола"],
  },
];

export const getTopic = (id: TopicId) => TOPICS.find((t) => t.id === id)!;
