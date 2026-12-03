"""SQLite access: connection factory, schema creation and content seeding."""
from __future__ import annotations

import json
import sqlite3
from collections.abc import Iterator
from contextlib import contextmanager
from pathlib import Path

from . import config


def connect(path: Path | str | None = None) -> sqlite3.Connection:
    p = Path(path or config.DATABASE_PATH)
    p.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(p, timeout=15, isolation_level=None, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    conn.execute("PRAGMA journal_mode = WAL")
    return conn


@contextmanager
def tx(conn: sqlite3.Connection) -> Iterator[sqlite3.Connection]:
    """Write transaction; BEGIN IMMEDIATE serialises concurrent writers."""
    conn.execute("BEGIN IMMEDIATE")
    try:
        yield conn
    except BaseException:
        conn.execute("ROLLBACK")
        raise
    else:
        conn.execute("COMMIT")


def init_db(conn: sqlite3.Connection, content_path: Path | None = None) -> None:
    """Creates tables and upserts quiz content. Safe on every start."""
    conn.executescript((Path(__file__).parent / "schema.sql").read_text(encoding="utf-8"))
    data = json.loads(Path(content_path or config.CONTENT_PATH).read_text(encoding="utf-8"))
    with tx(conn):
        for t in data["tests"]:
            conn.execute(
                """INSERT INTO tests (id, title, topic_ids, questions_per_attempt, status) VALUES (?, ?, ?, ?, ?)
                   ON CONFLICT (id) DO UPDATE SET title = excluded.title, topic_ids = excluded.topic_ids,
                     questions_per_attempt = excluded.questions_per_attempt, status = excluded.status""",
                (t["id"], t["title"], json.dumps(t["topicIds"]), t["questionsPerAttempt"], t["status"]),
            )
        for q in data["questions"]:
            conn.execute(
                """INSERT INTO questions (id, topic_id, prompt, options, correct_index, explanation) VALUES (?, ?, ?, ?, ?, ?)
                   ON CONFLICT (id) DO UPDATE SET topic_id = excluded.topic_id, prompt = excluded.prompt,
                     options = excluded.options, correct_index = excluded.correct_index, explanation = excluded.explanation""",
                (q["id"], q["topicId"], q["prompt"], json.dumps(q["options"], ensure_ascii=False), q["correctIndex"], q["explanation"]),
            )
