"""
MathLab quiz logic — server-side and authoritative.

Business rules
  - 5 questions per test, 4 options, exactly one correct
  - correct = 1 point, wrong = 0, max 5
  - percentage = score / 5 * 100
  - questions are shuffled at the start of every attempt
  - an answer cannot be changed; resubmission is idempotent
"""
from __future__ import annotations

import json
import random
import sqlite3
import uuid
from datetime import datetime, timezone

from .db import tx

POINTS_PER_CORRECT = 1
MAX_HISTORY = 50


class QuizError(Exception):
    STATUS = {"not_found": 404, "locked": 403, "invalid": 422, "finished": 409}

    def __init__(self, code: str, message: str):
        super().__init__(message)
        self.code, self.message = code, message

    @property
    def status(self) -> int:
        return self.STATUS.get(self.code, 400)


def _now() -> str:
    return datetime.now(timezone.utc).isoformat().replace("+00:00", "Z")


def list_tests(conn: sqlite3.Connection) -> list[dict]:
    out = []
    for t in conn.execute("SELECT * FROM tests ORDER BY rowid"):
        topics = json.loads(t["topic_ids"])
        n = conn.execute(
            f"SELECT COUNT(*) FROM questions WHERE is_active = 1 AND topic_id IN ({','.join('?' * len(topics))})", topics
        ).fetchone()[0]
        out.append({"id": t["id"], "title": t["title"], "topicIds": topics, "status": t["status"],
                    "questionsPerAttempt": t["questions_per_attempt"], "poolSize": n})
    return out


def start_attempt(conn: sqlite3.Connection, player_id: str, test_id: str, rng: random.Random | None = None) -> dict:
    rng = rng or random.SystemRandom()
    with tx(conn):
        t = conn.execute("SELECT * FROM tests WHERE id = ?", (test_id,)).fetchone()
        if not t:
            raise QuizError("not_found", "Тест табылмады")
        if t["status"] != "available":
            raise QuizError("locked", "Бұл тест әлі дайын емес")
        topics = json.loads(t["topic_ids"])
        rows = list(conn.execute(
            f"SELECT id, topic_id, prompt, options FROM questions WHERE is_active = 1 AND topic_id IN ({','.join('?' * len(topics))})",
            topics,
        ))
        rng.shuffle(rows)
        rows = rows[: t["questions_per_attempt"]]
        attempt_id = str(uuid.uuid4())
        conn.execute(
            "INSERT INTO attempts (id, player_id, test_id, question_ids, started_at) VALUES (?, ?, ?, ?, ?)",
            (attempt_id, player_id, test_id, json.dumps([r["id"] for r in rows]), _now()),
        )
    return {
        "attemptId": attempt_id,
        "testId": test_id,
        # the correct answer is NOT sent before the student answers
        "questions": [{"id": r["id"], "topicId": r["topic_id"], "prompt": r["prompt"], "options": json.loads(r["options"])} for r in rows],
    }


def submit_answer(conn: sqlite3.Connection, player_id: str, attempt_id: str, question_id: str, selected: int) -> dict:
    with tx(conn):
        a = conn.execute("SELECT * FROM attempts WHERE id = ? AND player_id = ?", (attempt_id, player_id)).fetchone()
        if not a:
            raise QuizError("not_found", "Әрекет табылмады")
        ids = json.loads(a["question_ids"])
        if question_id not in ids:
            raise QuizError("invalid", "Сұрақ бұл тестке жатпайды")
        q = conn.execute("SELECT * FROM questions WHERE id = ?", (question_id,)).fetchone()
        ex = conn.execute("SELECT * FROM answers WHERE attempt_id = ? AND question_id = ?", (attempt_id, question_id)).fetchone()
        duplicate = ex is not None
        if not duplicate:
            if a["finished_at"]:
                raise QuizError("finished", "Тест аяқталған")
            if isinstance(selected, bool) or not isinstance(selected, int) or not 0 <= selected <= 3:
                raise QuizError("invalid", "Жауап нұсқасы дұрыс емес")
            correct = selected == q["correct_index"]
            conn.execute(
                "INSERT INTO answers (attempt_id, question_id, selected_index, is_correct, answered_at) VALUES (?, ?, ?, ?, ?)",
                (attempt_id, question_id, selected, int(correct), _now()),
            )
            score = conn.execute("SELECT COALESCE(SUM(is_correct), 0) FROM answers WHERE attempt_id = ?", (attempt_id,)).fetchone()[0]
            answered = conn.execute("SELECT COUNT(*) FROM answers WHERE attempt_id = ?", (attempt_id,)).fetchone()[0]
            finished = answered >= len(ids)
            conn.execute(
                "UPDATE attempts SET score = ?, finished_at = ? WHERE id = ?",
                (score * POINTS_PER_CORRECT, _now() if finished else None, attempt_id),
            )
        else:
            selected, correct = ex["selected_index"], bool(ex["is_correct"])
        a = conn.execute("SELECT * FROM attempts WHERE id = ?", (attempt_id,)).fetchone()
    return {
        "questionId": question_id, "selectedIndex": selected, "isCorrect": correct,
        "correctIndex": q["correct_index"], "explanation": q["explanation"],
        "score": a["score"], "finished": a["finished_at"] is not None, "duplicate": duplicate,
    }


def get_result(conn: sqlite3.Connection, player_id: str, attempt_id: str) -> dict:
    a = conn.execute(
        "SELECT a.*, t.title FROM attempts a JOIN tests t ON t.id = a.test_id WHERE a.id = ? AND a.player_id = ?",
        (attempt_id, player_id),
    ).fetchone()
    if not a:
        raise QuizError("not_found", "Нәтиже табылмады")
    return _result(conn, a)


def _result(conn: sqlite3.Connection, a: sqlite3.Row) -> dict:
    ids = json.loads(a["question_ids"])
    max_score = len(ids) * POINTS_PER_CORRECT
    answers = []
    for r in conn.execute(
        "SELECT an.*, q.prompt, q.options, q.topic_id, q.explanation, q.correct_index FROM answers an "
        "JOIN questions q ON q.id = an.question_id WHERE an.attempt_id = ? ORDER BY an.seq",
        (a["id"],),
    ):
        answers.append({
            "questionId": r["question_id"], "selectedIndex": r["selected_index"], "correctIndex": r["correct_index"],
            "isCorrect": bool(r["is_correct"]), "prompt": r["prompt"], "options": json.loads(r["options"]),
            "topicId": r["topic_id"], "explanation": r["explanation"],
        })
    return {
        "id": a["id"], "testId": a["test_id"], "testTitle": a["title"], "finishedAt": a["finished_at"] or a["started_at"],
        "finished": a["finished_at"] is not None, "score": a["score"], "maxScore": max_score,
        "percentage": round(a["score"] / max_score * 100) if max_score else 0, "answers": answers,
    }


def history(conn: sqlite3.Connection, player_id: str) -> list[dict]:
    rows = conn.execute(
        "SELECT a.*, t.title FROM attempts a JOIN tests t ON t.id = a.test_id "
        "WHERE a.player_id = ? AND a.finished_at IS NOT NULL ORDER BY a.finished_at DESC LIMIT ?",
        (player_id, MAX_HISTORY),
    ).fetchall()
    return [_result(conn, a) for a in rows]


def clear_history(conn: sqlite3.Connection, player_id: str) -> int:
    with tx(conn):
        return conn.execute("DELETE FROM attempts WHERE player_id = ?", (player_id,)).rowcount
