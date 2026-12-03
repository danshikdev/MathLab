# MathLab — интерактивные тесты по математике

**Backend: Python** (FastAPI + SQLite) · **Frontend:** Next.js 15 + React 19 + TypeScript + Tailwind CSS + Framer Motion + KaTeX

```
MathLab/
├── start.bat          ← Windows: двойной клик
├── start.command      ← macOS: двойной клик
├── start.sh           ← macOS / Linux из терминала
├── backend/           ← Python: вопросы, проверка ответов, подсчёт баллов, история
│   ├── app/main.py        HTTP API (FastAPI), документация на /docs
│   ├── app/quiz.py        бизнес-правила теста
│   ├── app/db.py          SQLite: создание таблиц и загрузка вопросов
│   ├── app/schema.sql     структура базы
│   ├── app/content/quiz.json   тесты и 50 вопросов (5 тем × 10)
│   └── tests/             pytest: 14 тестов
├── frontend/          ← Next.js: интерфейс
└── scripts/           ← лаунчеры
```

## Запуск одной кнопкой
- **Windows:** распакуйте архив и дважды кликните **`start.bat`**.
- **macOS:** дважды кликните **`start.command`** или в Терминале `bash start.sh`. Если macOS пишет «нельзя открыть… неустановленный разработчик»: «Системные настройки» → «Конфиденциальность и безопасность» → **«Подтвердить вход»** (или «Всё равно открыть»), затем снова дважды кликнуть. Либо в Терминале: `bash start.sh`.
  Первый запуск нужен с нормальным интернетом (скачиваются Python-пакеты, Node.js и npm-пакеты); при `npm error network` подключитесь к другой сети и запустите снова.

Скрипт по очереди проверяет и при необходимости скачивает:
1. Python 3.10+;
2. Node.js 18.18+;
3. базу данных — **SQLite встроен в Python, скачивать ничего не нужно**;
4. Python-пакеты (`backend/.venv`);
5. npm-пакеты;
6. затем запускает backend (порт 8100) и frontend (порт 3100) и открывает браузер.

Если всё уже установлено, сайт поднимается за несколько секунд. Остановка — Ctrl+C или закрыть окно.
Порты отличаются от MATHLINGO (8000/3000), поэтому оба проекта можно запускать одновременно.

| Windows | macOS / Linux | Что делает |
|---|---|---|
| `start.bat -Check` | `./start.sh --check` | только проверить установленное |
| `start.bat -Test` | `./start.sh --test` | запустить все тесты |
| `start.bat -ResetDb` | `./start.sh --reset-db` | очистить базу |
| `start.bat -Prod` | `./start.sh --prod` | продакшн-режим Next.js |
| `start.bat -NoBrowser` | `./start.sh --no-browser` | не открывать браузер |

## Как устроено (для защиты)

```
 Браузер (Next.js)  ──HTTP/JSON──▶  Python: FastAPI  ──▶  SQLite (mathlab.db)
```

Бизнес-правила выполняются на сервере (`backend/app/quiz.py`):
- 10 вопросов на тест, перемешиваются при каждой попытке. Сервер отдаёт их **без правильных ответов**.
- 1 балл за правильный ответ, 0 за неправильный, максимум 10; процент = балл / 10 × 100.
- Ответ нельзя изменить; повторная отправка не засчитывается дважды (уникальный ключ + транзакция).
- История результатов хранится в базе. Аккаунтов нет: браузер получает анонимный идентификатор (заголовок `X-Player-Id`), и каждый видит только свои результаты.

| Метод | Путь | Назначение |
|---|---|---|
| GET | `/api/tests` | список тестов |
| POST | `/api/attempts` | начать тест → 10 вопросов без ответов |
| POST | `/api/attempts/{id}/answers` | проверить ответ → верно/неверно, объяснение, текущий балл |
| GET | `/api/attempts/{id}` | результат попытки и разбор |
| GET / DELETE | `/api/results` | история результатов / очистить |

Документация API: **http://localhost:8100/docs**.

Вопросы редактируются в `backend/app/content/quiz.json`. После правки выполните `python scripts/sync_content.py`.

## Тесты
`start.bat -Test` / `./start.sh --test`: 14 тестов pytest (баллы, проценты, перемешивание, одновременные запросы, HTTP API) + 9 тестов фронтенда.

## Хостинг
Связка та же, что у MATHLINGO:
- **Backend:** Railway (Free план, Root Directory = `backend`, Volume на `/data`, переменная `CORS_ORIGINS=https://ваш-сайт.vercel.app`).
- **Frontend:** Vercel (Root Directory = `frontend`, `NEXT_PUBLIC_API_URL=https://xxx.up.railway.app`).

Бесплатный Render не подходит: он стирает файл SQLite при каждом засыпании сервиса.
