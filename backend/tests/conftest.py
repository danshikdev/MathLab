import json
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
from app import db  # noqa: E402
from app.config import CONTENT_PATH  # noqa: E402

CONTENT = json.loads(CONTENT_PATH.read_text(encoding="utf-8"))
KEY = {q["id"]: q["correctIndex"] for q in CONTENT["questions"]}
PLAYER = "player-0001-aaaa"


@pytest.fixture
def conn(tmp_path):
    c = db.connect(tmp_path / "t.db")
    db.init_db(c)
    yield c
    c.close()
