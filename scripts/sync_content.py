"""Copies backend/app/content/quiz.json (source of truth) to the frontend."""
import shutil
from pathlib import Path

root = Path(__file__).resolve().parent.parent
src = root / "backend" / "app" / "content" / "quiz.json"
dst = root / "frontend" / "src" / "data" / "quiz.json"
shutil.copyfile(src, dst)
print(f"synced {src.relative_to(root)} -> {dst.relative_to(root)}")
