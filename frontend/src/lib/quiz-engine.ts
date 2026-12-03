/**
 * Pure quiz engine — no React, no browser APIs — so it can be unit-tested
 * and reused later with server-side question management.
 *
 * Business rules
 *  - 10 questions per attempt, each with 4 options and exactly one correct.
 *  - Correct answer = 1 point, wrong answer = 0 points. Max score = 10.
 *  - Percentage = score / 10 * 100.
 *  - Questions are shuffled at the beginning of every attempt.
 */
import type { AnswerRecord, AttemptResult, OptionIndex, Question, TestDefinition } from "./types";

export const POINTS_PER_CORRECT = 1;

export type Rng = () => number;

/** Fisher–Yates shuffle. Returns a new array; the input is not mutated. */
export function shuffle<T>(items: readonly T[], rng: Rng = Math.random): T[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** Draws a shuffled set of questions for one attempt of a test. */
export function buildAttemptQuestions(
  test: TestDefinition,
  bank: readonly Question[],
  rng: Rng = Math.random,
): Question[] {
  const pool = bank.filter((q) => test.topicIds.includes(q.topicId));
  return shuffle(pool, rng).slice(0, test.questionsPerAttempt);
}

// ------------------------------------------------------------------ state

export type QuizPhase = "answering" | "checked" | "finished";

export interface QuizState {
  questions: Question[];
  index: number;
  selected: OptionIndex | null;
  phase: QuizPhase;
  answers: AnswerRecord[];
  /** Increments on every restart — handy as a React key for animations. */
  attempt: number;
}

export type QuizAction =
  | { type: "select"; option: OptionIndex }
  | { type: "check" }
  /** Server mode: the server's verdict reveals the correct option right before "check". */
  | { type: "reveal"; correctIndex: OptionIndex; explanation: string }
  | { type: "next" }
  | { type: "restart"; questions: Question[] };

export function createQuizState(questions: Question[], attempt = 1): QuizState {
  return { questions, index: 0, selected: null, phase: "answering", answers: [], attempt };
}

export function quizReducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case "select": {
      // Answers are locked once checked.
      if (state.phase !== "answering") return state;
      return { ...state, selected: action.option };
    }
    case "reveal": {
      if (state.phase !== "answering") return state;
      const questions = state.questions.slice();
      questions[state.index] = { ...questions[state.index], correctIndex: action.correctIndex, explanation: action.explanation };
      return { ...state, questions };
    }
    case "check": {
      if (state.phase !== "answering" || state.selected === null) return state;
      const q = state.questions[state.index];
      const record: AnswerRecord = {
        questionId: q.id,
        selectedIndex: state.selected,
        correctIndex: q.correctIndex,
        isCorrect: state.selected === q.correctIndex,
      };
      return { ...state, phase: "checked", answers: [...state.answers, record] };
    }
    case "next": {
      if (state.phase !== "checked") return state;
      const isLast = state.index >= state.questions.length - 1;
      if (isLast) return { ...state, phase: "finished", selected: null };
      return { ...state, index: state.index + 1, selected: null, phase: "answering" };
    }
    case "restart":
      return createQuizState(action.questions, state.attempt + 1);
    default:
      return state;
  }
}

// ---------------------------------------------------------------- scoring

export function scoreOf(answers: readonly AnswerRecord[]): number {
  return answers.reduce((sum, a) => sum + (a.isCorrect ? POINTS_PER_CORRECT : 0), 0);
}

export function percentageOf(score: number, maxScore: number): number {
  if (maxScore <= 0) return 0;
  return Math.round((score / maxScore) * 100);
}

export function buildAttemptResult(
  test: Pick<TestDefinition, "id" | "title">,
  state: QuizState,
  now: Date = new Date(),
): AttemptResult {
  const score = scoreOf(state.answers);
  const maxScore = state.questions.length * POINTS_PER_CORRECT;
  return {
    id: `${test.id}-${now.getTime()}`,
    testId: test.id,
    testTitle: test.title,
    finishedAt: now.toISOString(),
    score,
    maxScore,
    percentage: percentageOf(score, maxScore),
    answers: state.answers,
  };
}

/** Grade band used for medals and encouragement text. */
export type Grade = "perfect" | "great" | "good" | "fair" | "retry";

export function gradeOf(percentage: number): Grade {
  if (percentage >= 100) return "perfect";
  if (percentage >= 80) return "great";
  if (percentage >= 60) return "good";
  if (percentage >= 40) return "fair";
  return "retry";
}
