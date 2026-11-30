# Backend

FastAPI service for the Gold Mining Framework.

## Setup

Requires Python 3.11+.

```bash
./setup.sh
# edit .env with your API keys
source venv/bin/activate
uvicorn main:app --reload --port 8000
```

Or manually:

```bash
python3.12 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env
```

Interactive API docs: `http://localhost:8000/docs`

## Processes

| Process | Command |
| --- | --- |
| API | `uvicorn main:app --host 0.0.0.0 --port 8000` |
| Worker | `python -m arq worker.WorkerSettings` |

## Endpoints

The API never fetches third-party data. Research comes from the user: `POST /api/projects/{id}/pipeline/run` takes `market_input`, optional `selected_market`, and the user's own `research_notes`, then runs market_expand → pain_points → business_ideas → landing_page.

| Area | Routes |
| --- | --- |
| Health | `GET /health`, `/health/db`, `/health/redis`, `/health/claude` |
| LLM proxy | `POST /api/claude/messages`, `POST /api/claude/stream` |
| Projects | `GET/POST /api/projects`, `GET /api/projects/{id}`, `PUT /api/projects/{id}/data`, `GET /api/projects/{id}/jobs` |
| Pipeline | `POST /api/projects/{id}/pipeline/run`, `/resume`, `GET .../pipeline/runs`, `GET /api/pipeline/dag` |
| Cache | `GET /api/cache/stats` |
| Events | `GET /api/events/{project_id}` (SSE) |

## Development

```bash
ruff check .                 # lint (config in ruff.toml)
python -m pytest -q          # tests
alembic upgrade head         # apply migrations
alembic revision --autogenerate -m "describe change"
```
