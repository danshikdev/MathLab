/**
 * Client for the Python backend (FastAPI, ../backend).
 * Enabled when NEXT_PUBLIC_API_URL is set (the start scripts do this); otherwise the app runs offline.
 */
import type { AttemptResult, OptionIndex, Question } from "./types";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/+$/, "");
export const serverMode = API_URL !== "";

const PLAYER_KEY = "mathlab:player";

/** Anonymous id of this browser — MathLab has no accounts. */
export function playerId(): string {
  try {
    let id = localStorage.getItem(PLAYER_KEY);
    if (!id) {
      id = crypto.randomUUID();
      localStorage.setItem(PLAYER_KEY, id);
    }
    return id;
  } catch {
    return "anonymous-browser";
  }
}

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function req<T>(method: string, path: string, body?: unknown): Promise<T> {
  let res: Response;
  try {
    res = await fetch(API_URL + path, {
      method,
      headers: { "Content-Type": "application/json", "X-Player-Id": playerId() },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, "Серверге қосылу мүмкін болмады. Python-сервер іске қосылғанын тексеріңіз.");
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(res.status, (data && typeof data.detail === "string" && data.detail) || `Сервер қатесі (${res.status})`);
  return data as T;
}

export interface ServerQuestion {
  id: string;
  topicId: Question["topicId"];
  prompt: string;
  options: [string, string, string, string];
}

export interface AnswerVerdict {
  isCorrect: boolean;
  correctIndex: OptionIndex;
  explanation: string;
  score: number;
  finished: boolean;
}

export const api = {
  startAttempt: (testId: string) => req<{ attemptId: string; questions: ServerQuestion[] }>("POST", "/api/attempts", { testId }),
  answer: (attemptId: string, questionId: string, selectedIndex: number) =>
    req<AnswerVerdict>("POST", `/api/attempts/${encodeURIComponent(attemptId)}/answers`, { questionId, selectedIndex }),
  result: (attemptId: string) => req<AttemptResult>("GET", `/api/attempts/${encodeURIComponent(attemptId)}`),
  history: () => req<AttemptResult[]>("GET", "/api/results"),
  clearHistory: () => req<{ deleted: number }>("DELETE", "/api/results"),
};
