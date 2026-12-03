"""Settings from environment variables (all optional)."""
import os
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = Path(os.environ.get("MATHLAB_DATA_DIR", BASE_DIR / "data"))
DATABASE_PATH = Path(os.environ.get("DATABASE_PATH", DATA_DIR / "mathlab.db"))
CONTENT_PATH = BASE_DIR / "app" / "content" / "quiz.json"
CORS_ORIGINS = [o.strip() for o in os.environ.get("CORS_ORIGINS", "").split(",") if o.strip()]
