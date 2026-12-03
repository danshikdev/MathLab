import type { Question } from "@/lib/types";
import data from "./quiz.json";

/**
 * Question bank. Source of truth: backend/app/content/quiz.json (the Python server checks answers).
 * This copy is used for the offline mode — refresh it with `python scripts/sync_content.py`.
 * Inline LaTeX goes between `$...$` and is rendered with KaTeX.
 */
export const QUESTIONS = data.questions as Question[];

export const getQuestion = (id: string) => QUESTIONS.find((q) => q.id === id);
