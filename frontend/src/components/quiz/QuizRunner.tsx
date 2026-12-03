"use client";

import Link from "next/link";
import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, ChartColumn, Keyboard, RotateCcw } from "lucide-react";
import { AnswerReview } from "@/components/results/AnswerReview";
import { ResultSummary } from "@/components/results/ResultSummary";
import { Button, ButtonLink } from "@/components/ui/Button";
import { Illustration } from "@/components/ui/Illustration";
import { MathText } from "@/components/ui/MathText";
import { QUESTIONS } from "@/data/questions";
import { getTopic } from "@/data/topics";
import { getTest } from "@/data/tests";
import {
  buildAttemptQuestions,
  buildAttemptResult,
  createQuizState,
  quizReducer,
  scoreOf,
} from "@/lib/quiz-engine";
import { resultsRepository } from "@/lib/storage/results-repository";
import { api, serverMode } from "@/lib/api";
import { useSettings } from "@/lib/storage/settings-store";
import type { AttemptResult, OptionIndex, Question } from "@/lib/types";
import { FeedbackPanel } from "./FeedbackPanel";
import { OptionButton, type OptionState } from "./OptionButton";
import { QuizProgress } from "./QuizProgress";

const KEY_TO_OPTION: Record<string, OptionIndex> = { "1": 0, "2": 1, "3": 2, "4": 3, a: 0, b: 1, c: 2, d: 3 };

export function QuizRunner({ testId }: { testId: string }) {
  const test = getTest(testId)!;
  const [settings] = useSettings();
  const [state, dispatch] = useReducer(quizReducer, [], createQuizState);
  const [result, setResult] = useState<AttemptResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const attemptId = useRef<string | null>(null);
  const topRef = useRef<HTMLDivElement>(null);

  // A new attempt: shuffled by the Python server (server mode) or locally (offline demo).
  // Never during SSR, so markup stays deterministic for hydration.
  const loadQuestions = useCallback(async () => {
    setError(null);
    if (!serverMode) {
      dispatch({ type: "restart", questions: buildAttemptQuestions(test, QUESTIONS) });
      return;
    }
    // Clear the previous attempt right away (shows a skeleton) so a finished state can't be re-saved.
    attemptId.current = null;
    dispatch({ type: "restart", questions: [] });
    try {
      const a = await api.startAttempt(test.id);
      attemptId.current = a.attemptId;
      // The server does not send the correct answer; it is revealed after checking.
      const questions: Question[] = a.questions.map((q) => ({ ...q, correctIndex: 0, explanation: "" }));
      dispatch({ type: "restart", questions });
    } catch (e) {
      setError((e as Error).message);
    }
  }, [test]);

  const startAttempt = useCallback(() => {
    setResult(null);
    void loadQuestions();
    topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [loadQuestions]);

  const loaded = useRef(false);
  useEffect(() => {
    if (loaded.current) return; // one attempt per visit (strict-mode safe)
    loaded.current = true;
    void loadQuestions();
  }, [loadQuestions]);

  // Persist the result once the attempt is finished.
  const saving = useRef(false);
  useEffect(() => {
    if (state.phase !== "finished" || result || saving.current) return;
    saving.current = true;
    (async () => {
      try {
        const r = serverMode && attemptId.current ? await api.result(attemptId.current) : buildAttemptResult(test, state);
        resultsRepository.save(r);
        setResult(r);
        topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      } catch (e) {
        setError((e as Error).message);
      } finally {
        saving.current = false;
      }
    })();
  }, [state, result, test]);

  // Check: in server mode the Python backend decides whether the answer is correct.
  const check = useCallback(async () => {
    if (state.phase !== "answering" || state.selected === null || busy) return;
    if (!serverMode) {
      dispatch({ type: "check" });
      return;
    }
    setBusy(true);
    setError(null);
    try {
      const q = state.questions[state.index];
      const v = await api.answer(attemptId.current!, q.id, state.selected);
      dispatch({ type: "reveal", correctIndex: v.correctIndex, explanation: v.explanation });
      dispatch({ type: "check" });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }, [state, busy]);

  const question = state.questions[state.index];
  const lastAnswer = state.phase === "checked" ? state.answers[state.answers.length - 1] : undefined;
  const isLast = state.index === state.questions.length - 1;
  const score = scoreOf(state.answers);

  // Keyboard: 1–4 / A–D choose, Enter checks or goes next.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const target = e.target as HTMLElement;
      if (target.closest("input, textarea, select")) return;
      const opt = KEY_TO_OPTION[e.key.toLowerCase()];
      if (opt !== undefined && state.phase === "answering") {
        e.preventDefault();
        dispatch({ type: "select", option: opt });
      } else if (e.key === "Enter" && !target.closest("button, a")) {
        if (state.phase === "answering" && state.selected !== null) void check();
        else if (state.phase === "checked") dispatch({ type: "next" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [state.phase, state.selected, check]);

  const optionState = (i: number): OptionState => {
    if (state.phase === "answering") return state.selected === i ? "selected" : "idle";
    if (i === question.correctIndex) return "correct";
    if (i === state.selected) return "wrong";
    return "dimmed";
  };

  const mascot = lastAnswer ? (lastAnswer.isCorrect ? "mascot-celebrating" : "mascot-main") : "mascot-study";

  return (
    <div ref={topRef} className="mx-auto max-w-4xl scroll-mt-6">
      {/* Header */}
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <Link
          href="/tests"
          className="grid size-11 place-items-center rounded-2xl bg-white text-ink-soft shadow-soft transition hover:text-brand-700"
          aria-label="Тесттер тізіміне оралу"
        >
          <ArrowLeft className="size-5" />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="truncate text-2xl font-black tracking-tight text-navy-800 md:text-3xl">{test.title}</h1>
          </div>
          <p className="text-sm text-muted">{test.questionsPerAttempt} сұрақ · дұрыс жауапқа 1 ұпай · ең көбі {test.questionsPerAttempt} ұпай</p>
        </div>
        {!result && state.questions.length > 0 && (
          <Button variant="secondary" onClick={startAttempt} icon={<RotateCcw className="size-4" />} data-testid="restart-inline">
            <span className="hidden sm:inline">Қайта бастау</span>
          </Button>
        )}
      </div>

      {result ? (
        <div className="space-y-8">
          <ResultSummary
            result={result}
            onRestart={startAttempt}
            extraActions={
              <ButtonLink size="lg" variant="ghost" href="/results" icon={<ChartColumn className="size-5" />}>
                Нәтижелер
              </ButtonLink>
            }
          />
          <AnswerReview answers={result.answers} />
        </div>
      ) : !question && error ? (
        <div className="card flex flex-col items-center gap-3 p-8 text-center" role="alert">
          <p className="font-display text-lg font-extrabold text-danger">Қате</p>
          <p className="max-w-md text-ink-soft">{error}</p>
          <Button onClick={startAttempt} icon={<RotateCcw className="size-4" />}>Қайталау</Button>
        </div>
      ) : !question ? (
        <div className="card h-[460px] animate-pulse" aria-label="Жүктелуде" />
      ) : (
        <div className="relative">
          <div className="card relative overflow-hidden p-4 sm:p-7">
            <QuizProgress index={state.index} total={state.questions.length} answers={state.answers} score={score} />

            <AnimatePresence mode="wait">
              <motion.div
                key={`${state.attempt}-${question.id}`}
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -40 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="mt-6"
              >
                <div className="flex items-center gap-4 rounded-3xl bg-gradient-to-br from-brand-50 to-white p-4 ring-1 ring-brand-100 sm:gap-5 sm:p-5">
                  <div className={`grid size-16 shrink-0 place-items-center rounded-2xl bg-gradient-to-br sm:size-20 ${getTopic(question.topicId).accent}`}>
                    <Illustration name={getTopic(question.topicId).image} alt="" className="max-h-[66%] w-auto max-w-[70%]" sizes="80px" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider text-brand-500">{getTopic(question.topicId).title}</p>
                    <h2 className="mt-1 text-xl leading-snug font-extrabold text-navy-800 sm:text-2xl md:text-[28px]" data-testid="question-prompt" data-qid={question.id}>
                      <MathText text={question.prompt} />
                    </h2>
                  </div>
                  {/* Mascot reacts to the answer (desktop) */}
                  <div className="relative ml-auto hidden h-28 w-24 shrink-0 lg:block" aria-hidden>
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={mascot}
                        initial={{ opacity: 0, y: 10, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: 0.22 }}
                        className="absolute inset-0 grid place-items-end"
                      >
                        <Illustration name={mascot} alt="" className="max-h-full w-auto drop-shadow-lg" sizes="96px" />
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>

                <div role="radiogroup" aria-label="Жауап нұсқалары" className="mt-5 grid gap-3 sm:grid-cols-2">
                  {question.options.map((opt, i) => (
                    <OptionButton
                      key={i}
                      index={i}
                      text={opt}
                      state={optionState(i)}
                      disabled={state.phase !== "answering"}
                      onSelect={() => dispatch({ type: "select", option: i as OptionIndex })}
                    />
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>

            <AnimatePresence>
              {lastAnswer && (
                <div className="mt-5">
                  <FeedbackPanel
                    key={`${state.attempt}-${question.id}`}
                    question={question}
                    isCorrect={lastAnswer.isCorrect}
                    autoExplanation={settings.autoExplanation}
                  />
                </div>
              )}
            </AnimatePresence>

            {error && (
              <p className="mt-5 rounded-2xl bg-danger-soft px-4 py-3 text-sm font-bold text-danger" role="alert">
                {error} — қайта басып көріңіз.
              </p>
            )}

            {/* Action bar */}
            <div className="mt-6 flex flex-col-reverse items-stretch gap-3 sm:flex-row sm:items-center sm:justify-between">
              {settings.keyboardHints ? (
                <p className="hidden items-center gap-2 text-xs font-semibold text-muted sm:flex">
                  <Keyboard className="size-4" />
                  <kbd className="rounded-md bg-brand-50 px-1.5 py-0.5 font-mono text-brand-700">1–4</kbd> таңдау
                  <kbd className="rounded-md bg-brand-50 px-1.5 py-0.5 font-mono text-brand-700">Enter</kbd> растау
                </p>
              ) : (
                <span />
              )}
              {state.phase === "answering" ? (
                <Button
                  size="lg"
                  onClick={() => void check()}
                  disabled={state.selected === null || busy}
                  icon={<Check className="size-5" strokeWidth={3} />}
                  data-testid="check"
                  className="sm:min-w-64"
                >
                  Жауапты тексеру
                </Button>
              ) : (
                <Button
                  size="lg"
                  variant={isLast ? "success" : "primary"}
                  onClick={() => dispatch({ type: "next" })}
                  iconRight={<ArrowRight className="size-5" />}
                  data-testid="next"
                  className="sm:min-w-64"
                  autoFocus
                >
                  {isLast ? "Нәтижені көру" : "Келесі сұрақ"}
                </Button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
