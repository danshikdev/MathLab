"""
MathLab API (FastAPI).

Run:   uvicorn app.main:app --reload --port 8100
Docs:  http://localhost:8100/docs
"""
from __future__ import annotations

import re
import sqlite3
from collections.abc import Iterator
from contextlib import asynccontextmanager
from typing import Annotated, Optional

from fastapi import Depends, FastAPI, Header, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from . import config, db, quiz


@asynccontextmanager
async def lifespan(_: FastAPI):
    conn = db.connect()
    db.init_db(conn)
    conn.close()
    yield


app = FastAPI(
    title="MathLab API",
    version="1.0.0",
    description="Математика тесттерінің сервері: сұрақтарды араластыру, жауапты тексеру, нәтижелер тарихы.",
    lifespan=lifespan,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=config.CORS_ORIGINS,
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1)(:\d+)?",
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(quiz.QuizError)
async def quiz_error_handler(_: Request, exc: quiz.QuizError):
    return JSONResponse(status_code=exc.status, content={"code": exc.code, "detail": exc.message})


def get_db() -> Iterator[sqlite3.Connection]:
    conn = db.connect()
    try:
        yield conn
    finally:
        conn.close()


_PLAYER = re.compile(r"^[A-Za-z0-9-]{8,64}$")


def player(x_player_id: Annotated[Optional[str], Header()] = None) -> str:
    """Anonymous browser id sent by the frontend in the X-Player-Id header."""
    if not x_player_id or not _PLAYER.match(x_player_id):
        raise HTTPException(status_code=400, detail="X-Player-Id header is required")
    return x_player_id


DB = Annotated[sqlite3.Connection, Depends(get_db)]
Player = Annotated[str, Depends(player)]


class StartIn(BaseModel):
    testId: str


class AnswerIn(BaseModel):
    questionId: str
    selectedIndex: int = Field(ge=0, le=3)


@app.get("/api/health", tags=["system"])
def health(conn: DB):
    return {"status": "ok", "questions": conn.execute("SELECT COUNT(*) FROM questions").fetchone()[0]}


@app.get("/api/tests", tags=["quiz"])
def tests(conn: DB):
    return quiz.list_tests(conn)


@app.post("/api/attempts", tags=["quiz"])
def start(body: StartIn, player_id: Player, conn: DB):
    return quiz.start_attempt(conn, player_id, body.testId)


@app.post("/api/attempts/{attempt_id}/answers", tags=["quiz"])
def answer(attempt_id: str, body: AnswerIn, player_id: Player, conn: DB):
    return quiz.submit_answer(conn, player_id, attempt_id, body.questionId, body.selectedIndex)


@app.get("/api/attempts/{attempt_id}", tags=["quiz"])
def result(attempt_id: str, player_id: Player, conn: DB):
    return quiz.get_result(conn, player_id, attempt_id)


@app.get("/api/results", tags=["results"])
def results(player_id: Player, conn: DB):
    return quiz.history(conn, player_id)


@app.delete("/api/results", tags=["results"])
def clear_results(player_id: Player, conn: DB):
    return {"deleted": quiz.clear_history(conn, player_id)}
