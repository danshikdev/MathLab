"""MathLab business rules, tested directly against SQLite."""
import threading

import pytest

from app import db, quiz
from conftest import KEY, PLAYER


def play(conn, test_id, wrong_at=(), player=PLAYER):
    s = quiz.start_attempt(conn, player, test_id)
    for i, q in enumerate(s["questions"]):
        pick = (KEY[q["id"]] + 1) % 4 if i in wrong_at else KEY[q["id"]]
        r = quiz.submit_answer(conn, player, s["attemptId"], q["id"], pick)
    return s, r, quiz.get_result(conn, player, s["attemptId"])


def test_tests_listed(conn):
    t = {x["id"]: x for x in quiz.list_tests(conn)}
    assert t["mixed"]["poolSize"] == 50 and all(x["status"] == "available" for x in t.values())
    assert t["geometry"]["poolSize"] == 10 and t["functions"]["poolSize"] == 10


def test_ten_shuffled_questions_without_answers(conn):
    s = quiz.start_attempt(conn, PLAYER, "mixed")
    assert len(s["questions"]) == 10 and len({q["id"] for q in s["questions"]}) == 10
    assert all(set(q) == {"id", "topicId", "prompt", "options"} for q in s["questions"])
    orders = {tuple(q["id"] for q in quiz.start_attempt(conn, PLAYER, "arithmetic")["questions"]) for _ in range(20)}
    assert len(orders) > 3


def test_scoring_9_of_10(conn):
    _, last, r = play(conn, "mixed", wrong_at=(2,))
    assert last["finished"]
    assert (r["score"], r["maxScore"], r["percentage"]) == (9, 10, 90)
    assert sum(not a["isCorrect"] for a in r["answers"]) == 1 and len(r["answers"]) == 10


@pytest.mark.parametrize("wrong,score,pct", [((), 10, 100), (tuple(range(10)), 0, 0), ((0, 1, 2, 3), 6, 60)])
def test_percentages(conn, wrong, score, pct):
    r = play(conn, "fractions", wrong_at=wrong)[2]
    assert (r["score"], r["percentage"]) == (score, pct)


def test_answer_is_locked_and_idempotent(conn):
    s = quiz.start_attempt(conn, PLAYER, "equations")
    q = s["questions"][0]
    r1 = quiz.submit_answer(conn, PLAYER, s["attemptId"], q["id"], KEY[q["id"]])
    r2 = quiz.submit_answer(conn, PLAYER, s["attemptId"], q["id"], (KEY[q["id"]] + 1) % 4)
    assert r1["isCorrect"] and r2["duplicate"] and r2["isCorrect"] and r2["score"] == 1


def test_errors(conn):
    conn.execute("UPDATE tests SET status = 'soon' WHERE id = 'geometry'")
    with pytest.raises(quiz.QuizError) as e:
        quiz.start_attempt(conn, PLAYER, "geometry")
    assert e.value.code == "locked"
    s = quiz.start_attempt(conn, PLAYER, "mixed")
    with pytest.raises(quiz.QuizError):
        quiz.submit_answer(conn, PLAYER, s["attemptId"], "nope", 0)
    with pytest.raises(quiz.QuizError) as e:
        quiz.submit_answer(conn, "other-player-xx", s["attemptId"], s["questions"][0]["id"], 0)
    assert e.value.code == "not_found"


def test_history_and_clear(conn):
    play(conn, "mixed")
    play(conn, "arithmetic", wrong_at=(0,))
    quiz.start_attempt(conn, PLAYER, "mixed")  # unfinished — not in history
    h = quiz.history(conn, PLAYER)
    assert [x["testId"] for x in h] == ["arithmetic", "mixed"]
    assert quiz.history(conn, "someone-else-1") == []
    quiz.clear_history(conn, PLAYER)
    assert quiz.history(conn, PLAYER) == []


def test_concurrent_answers_count_once(tmp_path):
    path = tmp_path / "c.db"
    c = db.connect(path)
    db.init_db(c)
    s = quiz.start_attempt(c, PLAYER, "mixed")
    q = s["questions"][0]
    out = []

    def worker():
        cc = db.connect(path)
        out.append(quiz.submit_answer(cc, PLAYER, s["attemptId"], q["id"], KEY[q["id"]]))
        cc.close()

    ts = [threading.Thread(target=worker) for _ in range(6)]
    [t.start() for t in ts]
    [t.join() for t in ts]
    assert sum(not r["duplicate"] for r in out) == 1
    assert c.execute("SELECT score FROM attempts WHERE id = ?", (s["attemptId"],)).fetchone()[0] == 1


def test_frontend_content_copy_in_sync():
    import json
    from pathlib import Path
    from app.config import CONTENT_PATH
    front = Path(__file__).resolve().parents[2] / "frontend" / "src" / "data" / "quiz.json"
    if front.exists():
        assert json.loads(front.read_text(encoding="utf-8")) == json.loads(CONTENT_PATH.read_text(encoding="utf-8")), \
            "run scripts/sync_content.py"
