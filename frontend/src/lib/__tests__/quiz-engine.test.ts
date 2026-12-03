import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildAttemptQuestions,
  buildAttemptResult,
  createQuizState,
  gradeOf,
  percentageOf,
  quizReducer,
  scoreOf,
  shuffle,
  type QuizState,
} from "../quiz-engine";
import { QUESTIONS } from "../../data/questions";
import { TESTS, getTest } from "../../data/tests";
import type { OptionIndex } from "../types";

const seeded = (seed: number) => () => {
  // mulberry32
  seed |= 0;
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

test("question bank is well formed", () => {
  const ids = new Set<string>();
  for (const q of QUESTIONS) {
    assert.equal(q.options.length, 4, `${q.id} has 4 options`);
    assert.ok(q.correctIndex >= 0 && q.correctIndex <= 3);
    assert.equal(new Set(q.options).size, 4, `${q.id} options unique`);
    assert.ok(!ids.has(q.id), `duplicate id ${q.id}`);
    ids.add(q.id);
  }
});

test("every test is open and draws exactly 10 questions", () => {
  assert.equal(QUESTIONS.length, 50);
  for (const t of TESTS) {
    assert.equal(t.status, "available", t.id);
    const qs = buildAttemptQuestions(t, QUESTIONS);
    assert.equal(qs.length, 10, t.id);
    assert.equal(new Set(qs.map((q) => q.id)).size, 10, `${t.id} no duplicates`);
    assert.ok(qs.every((q) => t.topicIds.includes(q.topicId)));
  }
});

test("shuffle is a permutation and does not mutate", () => {
  const src = [1, 2, 3, 4, 5, 6, 7];
  const out = shuffle(src, seeded(3));
  assert.deepEqual(src, [1, 2, 3, 4, 5, 6, 7]);
  assert.deepEqual([...out].sort(), src);
});

test("question order is randomised between attempts", () => {
  const t = getTest("arithmetic")!;
  const orders = new Set<string>();
  for (let i = 0; i < 30; i++) orders.add(buildAttemptQuestions(t, QUESTIONS).map((q) => q.id).join(","));
  assert.ok(orders.size > 5, `expected many orders, got ${orders.size}`);
});

function play(state: QuizState, picks: (q: QuizState["questions"][number]) => OptionIndex) {
  let s = state;
  while (s.phase !== "finished") {
    s = quizReducer(s, { type: "select", option: picks(s.questions[s.index]) });
    s = quizReducer(s, { type: "check" });
    s = quizReducer(s, { type: "next" });
  }
  return s;
}

test("scoring: 1 point per correct, 0 per wrong, max 10, percentage", () => {
  const t = getTest("mixed")!;
  const qs = buildAttemptQuestions(t, QUESTIONS, seeded(42));
  let n = 0;
  // first 9 correct, last wrong
  const s = play(createQuizState(qs), (q) => (n++ < 9 ? q.correctIndex : (((q.correctIndex + 1) % 4) as OptionIndex)));
  assert.equal(scoreOf(s.answers), 9);
  const r = buildAttemptResult(t, s);
  assert.equal(r.maxScore, 10);
  assert.equal(r.score, 9);
  assert.equal(r.percentage, 90);
  assert.equal(r.answers.filter((a) => !a.isCorrect).length, 1);

  const all = play(createQuizState(qs), (q) => q.correctIndex);
  assert.equal(buildAttemptResult(t, all).percentage, 100);
  const none = play(createQuizState(qs), (q) => (((q.correctIndex + 2) % 4) as OptionIndex));
  assert.equal(buildAttemptResult(t, none).score, 0);
  assert.equal(buildAttemptResult(t, none).percentage, 0);
  for (let k = 0; k <= 10; k++) assert.equal(percentageOf(k, 10), (k / 10) * 100);
});

test("guards: cannot check without selection, cannot change answer after check, next only after check", () => {
  const qs = buildAttemptQuestions(getTest("equations")!, QUESTIONS);
  let s = createQuizState(qs);
  assert.equal(quizReducer(s, { type: "check" }), s);
  assert.equal(quizReducer(s, { type: "next" }), s);
  s = quizReducer(s, { type: "select", option: 2 });
  s = quizReducer(s, { type: "check" });
  const locked = quizReducer(s, { type: "select", option: 0 });
  assert.equal(locked.selected, 2);
  assert.equal(quizReducer(s, { type: "check" }).answers.length, 1, "double check is ignored");
});

test("restart resets the attempt with new questions", () => {
  const t = getTest("fractions")!;
  let s = play(createQuizState(buildAttemptQuestions(t, QUESTIONS)), (q) => q.correctIndex);
  assert.equal(s.phase, "finished");
  s = quizReducer(s, { type: "restart", questions: buildAttemptQuestions(t, QUESTIONS) });
  assert.equal(s.phase, "answering");
  assert.equal(s.index, 0);
  assert.equal(s.answers.length, 0);
  assert.equal(s.selected, null);
  assert.equal(s.attempt, 2);
});

test("grades", () => {
  assert.equal(gradeOf(100), "perfect");
  assert.equal(gradeOf(80), "great");
  assert.equal(gradeOf(60), "good");
  assert.equal(gradeOf(40), "fair");
  assert.equal(gradeOf(20), "retry");
});

test("server mode: reveal sets the verdict before check", () => {
  const qs = buildAttemptQuestions(getTest("mixed")!, QUESTIONS).map((q) => ({ ...q, correctIndex: 0 as const, explanation: "" }));
  let s = createQuizState(qs);
  s = quizReducer(s, { type: "select", option: 2 });
  s = quizReducer(s, { type: "reveal", correctIndex: 2, explanation: "x" });
  s = quizReducer(s, { type: "check" });
  assert.equal(s.answers[0].isCorrect, true);
  assert.equal(s.questions[0].explanation, "x");
  assert.equal(quizReducer(s, { type: "reveal", correctIndex: 1, explanation: "y" }), s, "no reveal after check");
});
