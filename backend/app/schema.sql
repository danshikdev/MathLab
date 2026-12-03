-- MathLab · SQLite schema. Created automatically on first start.
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS tests (
  id                    TEXT PRIMARY KEY,
  title                 TEXT NOT NULL,
  topic_ids             TEXT NOT NULL,          -- JSON array
  questions_per_attempt INTEGER NOT NULL DEFAULT 5,
  status                TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'soon'))
);

CREATE TABLE IF NOT EXISTS questions (
  id            TEXT PRIMARY KEY,
  topic_id      TEXT NOT NULL,
  prompt        TEXT NOT NULL,
  options       TEXT NOT NULL,                  -- JSON array of 4
  correct_index INTEGER NOT NULL CHECK (correct_index BETWEEN 0 AND 3),
  explanation   TEXT NOT NULL,
  is_active     INTEGER NOT NULL DEFAULT 1
);

-- A player is an anonymous browser id (MathLab has no accounts in the MVP).
CREATE TABLE IF NOT EXISTS attempts (
  id           TEXT PRIMARY KEY,
  player_id    TEXT NOT NULL,
  test_id      TEXT NOT NULL REFERENCES tests(id),
  question_ids TEXT NOT NULL,                   -- JSON array, shuffled order
  score        INTEGER NOT NULL DEFAULT 0,
  started_at   TEXT NOT NULL,
  finished_at  TEXT
);
CREATE INDEX IF NOT EXISTS attempts_player_idx ON attempts (player_id, finished_at);

CREATE TABLE IF NOT EXISTS answers (
  seq            INTEGER PRIMARY KEY AUTOINCREMENT,
  attempt_id     TEXT NOT NULL REFERENCES attempts(id) ON DELETE CASCADE,
  question_id    TEXT NOT NULL REFERENCES questions(id),
  selected_index INTEGER NOT NULL CHECK (selected_index BETWEEN 0 AND 3),
  is_correct     INTEGER NOT NULL,
  answered_at    TEXT NOT NULL,
  UNIQUE (attempt_id, question_id)              -- an answer cannot be changed or counted twice
);
