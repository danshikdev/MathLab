/**
 * Core domain types. Kept framework-agnostic so the same shapes can later be
 * served by an API / CMS for question management and result history.
 */

export type TopicId = "arithmetic" | "fractions" | "equations" | "geometry" | "functions";

/** `available` — questions exist; `soon` — no content yet. */
export type ContentStatus = "available" | "soon";

export interface Topic {
  id: TopicId;
  title: string;
  description: string;
  /** Key in the image manifest (src/data/assets.ts). */
  image: AssetKey;
  status: ContentStatus;
  /** Tailwind classes for the tile gradient behind the topic glyph. */
  accent: string;
  /** Sub-topics covered by the topic. */
  plannedSubtopics: string[];
}

export type OptionIndex = 0 | 1 | 2 | 3;

export interface Question {
  id: string;
  topicId: TopicId;
  /** Text with inline LaTeX between `$...$`. */
  prompt: string;
  /** Exactly four options, LaTeX allowed. */
  options: [string, string, string, string];
  correctIndex: OptionIndex;
  /** Shown after checking, LaTeX allowed. */
  explanation: string;
}

export interface TestDefinition {
  id: string;
  title: string;
  description: string;
  /** Topics whose questions form the pool. */
  topicIds: TopicId[];
  /** Number of questions drawn for one attempt. */
  questionsPerAttempt: number;
  image: AssetKey;
  status: ContentStatus;
  featured?: boolean;
}

export interface AnswerRecord {
  questionId: string;
  /** Filled by the server so history can be reviewed without the local question bank. */
  prompt?: string;
  options?: string[];
  topicId?: TopicId;
  explanation?: string;
  selectedIndex: OptionIndex;
  correctIndex: OptionIndex;
  isCorrect: boolean;
}

export interface AttemptResult {
  id: string;
  testId: string;
  testTitle: string;
  /** ISO date string. */
  finishedAt: string;
  score: number;
  maxScore: number;
  percentage: number;
  answers: AnswerRecord[];
}

export type AssetKey =
  | "mascot-main"
  | "mascot-study"
  | "mascot-celebrating"
  | "topic-arithmetic"
  | "topic-fractions"
  | "topic-equations"
  | "topic-geometry"
  | "topic-functions"
  | "medal-bronze"
  | "medal-silver"
  | "medal-gold"
  | "trophy-laurel"
  | "feedback-correct-badge"
  | "feedback-wrong-badge"
  | "stats-bars"
  | "target"
  | "calendar"
  | "books-stack"
  | "books-pencil"
  | "open-book"
  | "laptop"
  | "clipboard"
  | "decorative-banner"
  | "logo-mark"
  | "op-plus"
  | "op-minus"
  | "op-times"
  | "op-divide";
