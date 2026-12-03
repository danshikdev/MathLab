import type { AssetKey } from "@/lib/types";

/**
 * Image manifest for public/images/mathlab/.
 * Intrinsic sizes are stored so next/image can keep the original proportions.
 * All files are transparent PNGs extracted from the MATHLAB asset sheets
 * (see scripts/extract-assets.py).
 */
export const ASSET_BASE = "/images/mathlab";

export const ASSETS: Record<AssetKey, { w: number; h: number; alt: string }> = {
  "mascot-main": { w: 442, h: 468, alt: "MathLab роботы кітап ұстап, қол бұлғап тұр" },
  "mascot-study": { w: 320, h: 439, alt: "MathLab роботы үлкейткіш әйнекпен" },
  "mascot-celebrating": { w: 343, h: 343, alt: "MathLab роботы кубокпен қуанып тұр" },
  "topic-arithmetic": { w: 119, h: 109, alt: "Калькулятор" },
  "topic-fractions": { w: 79, h: 108, alt: "Жай бөлшек" },
  "topic-equations": { w: 119, h: 55, alt: "x = ?" },
  "topic-geometry": { w: 128, h: 101, alt: "Тікбұрышты үшбұрыш" },
  "topic-functions": { w: 108, h: 93, alt: "Өсу графигі" },
  "medal-bronze": { w: 119, h: 142, alt: "Қола медаль" },
  "medal-silver": { w: 121, h: 141, alt: "Күміс медаль" },
  "medal-gold": { w: 123, h: 148, alt: "Алтын медаль" },
  "trophy-laurel": { w: 246, h: 196, alt: "Лавр гүлшоқтары бар кубок" },
  "feedback-correct-badge": { w: 268, h: 120, alt: "Дұрыс!" },
  "feedback-wrong-badge": { w: 260, h: 120, alt: "Қате!" },
  "stats-bars": { w: 135, h: 127, alt: "Бағаналы диаграмма" },
  target: { w: 154, h: 166, alt: "Нысана" },
  calendar: { w: 187, h: 167, alt: "Күнтізбе" },
  "books-stack": { w: 218, h: 165, alt: "Кітаптар" },
  "books-pencil": { w: 155, h: 143, alt: "Кітаптар мен қарындаш" },
  "open-book": { w: 276, h: 197, alt: "Формулалары бар ашық кітап" },
  laptop: { w: 329, h: 252, alt: "MathLab ноутбугы" },
  clipboard: { w: 259, h: 261, alt: "Тексерілген тапсырмалар тізімі" },
  "decorative-banner": { w: 1691, h: 106, alt: "" },
  "logo-mark": { w: 100, h: 85, alt: "MathLab белгісі" },
  "op-plus": { w: 57, h: 63, alt: "Қосу" },
  "op-minus": { w: 56, h: 63, alt: "Азайту" },
  "op-times": { w: 56, h: 66, alt: "Көбейту" },
  "op-divide": { w: 59, h: 69, alt: "Бөлу" },
};

export const assetSrc = (key: AssetKey) => `${ASSET_BASE}/${key}.png`;
