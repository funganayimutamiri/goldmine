# Goldmine

A guided way to research and test a small-business idea: pick a market, check demand, gather what real customers say, turn their problems into business ideas, and generate a landing page brief.

Goldmine does not fetch or scrape third-party data. It shows you where to look and what to look for, and analyses the notes you bring back. A built-in set of made-up example notes lets you try the whole flow without any real data.

## Features

- **Market exploration** – expands a market into sub-niches and browsable mind maps
- **Market validation** – guided demand checks with free tools (Google Trends, search ads, Amazon, forums, free library market reports)
- **Customer research** – where to look (forums, reviews, conversations) and what to look for, with your notes collected in one place
- **Pain point analysis** – extracts customer problems from your research notes
- **Business idea generation** – applies strategic frameworks to the extracted pain points
- **Landing page brief** – produces a Before-After-Bridge landing page prompt
- **Cost dashboard** – Claude API spend by model and cache savings
- **Pipeline runner** – the research flow as a resumable DAG with live progress over SSE

## Tech stack

| Layer | Tools |
| --- | --- |
| Frontend | React 19, TypeScript, Vite, Tailwind CSS 4, Zustand, TanStack Query, React Flow, React Router |
| Backend | FastAPI, SQLAlchemy (async) + Alembic, arq job queue |
| Data | Postgres with pgvector (Supabase), Redis (Upstash) |
| Auth | Supabase Auth (JWT) |
| LLM | Anthropic Claude API (Sonnet 5.5, Haiku 4.5, Opus 5.5) |
| Monitoring | Sentry |
| Deploy | Vercel (frontend), Railway (backend), GitHub Actions |

## Getting started

### Prerequisites

- Node.js 22.12+
- Python 3.11+
- Optional for full functionality: Postgres with pgvector, Redis, Supabase project

### Frontend

```bash
npm install
cp .env.example .env.local   # fill in values; Supabase can be left blank for local dev
npm run dev                  # http://localhost:3000
```

### Backend

```bash
cd backend
./setup.sh                   # creates venv, installs deps, copies .env
# edit backend/.env with your API keys
source venv/bin/activate
uvicorn main:app --reload --port 8000
```

API docs are served at `http://localhost:8000/docs`. The Vite dev server proxies `/api` to the backend.

For quick local work, `CLAUDE_API_KEY` is the only required backend setting: job tracking falls back to an in-memory store when the database is unreachable, and the frontend skips login when the Supabase variables are blank. Endpoints that require a signed-in user (such as `/api/me`) still need the Supabase settings.

To run the background worker (pipeline jobs):

```bash
cd backend && source venv/bin/activate
python -m arq worker.WorkerSettings
```

### Database migrations

```bash
cd backend && source venv/bin/activate
alembic upgrade head
```

## Environment variables

See [`.env.example`](.env.example) (frontend) and [`backend/.env.example`](backend/.env.example) (backend) for the full list.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the frontend dev server |
| `npm run build` | Type-check and build the frontend |
| `npm run lint` | Lint the frontend |
| `npm run preview` | Preview the production build |
| `npm run backend` | Start the backend (expects the venv to be active) |

## Project structure

```
├── src/                  # React frontend
│   ├── components/       # wizard, market browser, pipeline, layout, ui
│   ├── pages/            # routed pages (login, cost dashboard)
│   ├── hooks/            # TanStack Query hooks, SSE
│   ├── services/         # API clients
│   ├── stores/           # Zustand stores
│   ├── lib/              # prompts, Supabase, Sentry setup
│   └── types/
├── backend/
│   ├── main.py           # FastAPI app and routes
│   ├── worker.py         # arq background worker
│   ├── pipeline/         # DAG definition, executor, node handlers, model routing
│   ├── services/         # Claude client, caching, embeddings, events
│   ├── repositories/     # async data access
│   ├── middleware/       # auth, rate limiting
│   ├── db/               # SQLAlchemy models and config
│   └── alembic/          # migrations
└── .github/workflows/    # CI and deploy
```

## Deployment

- **Frontend** – Vercel (`vercel.json`). Set the `VITE_*` variables in the Vercel project.
- **Backend** – Railway (`backend/railway.toml`, `backend/Procfile` runs both the web and worker processes).
- **CD** – run the "CD - Deploy to Production" workflow manually from the Actions tab. It runs CI first and needs the `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`, and `RAILWAY_TOKEN` repository secrets.

## License

MIT – see [LICENSE](LICENSE).
