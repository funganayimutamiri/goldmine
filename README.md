# Goldmine

A step-by-step guide for starting a small business in the UK: find an idea, check demand, learn what real customers say, test cheaply, plan a first version, set up properly and find support and funding.

Goldmine does not fetch or scrape third-party data. It shows you where to look and what to look for, and analyses the notes you bring back. A built-in set of made-up example notes lets you try the whole flow without any real data.

## The journey

A home page shows nine stages as a checklist. People start wherever fits them (no idea yet, an idea, or research already done) and can open any stage at any time.

1. **Find an idea** – browse 150+ niches across Health, Wealth and Relationships, as lists, search or a mind map
2. **Check demand** – guided checks with free tools (Google Trends, search ads, Amazon, forums, free library market reports)
3. **Research customers** – where to look and what to look for, with your notes collected in one place
4. **Shape your idea** – write down the problems from your notes and the ideas that solve them, or use your own idea
5. **Talk to customers** – a conversation guide, your notes, and your takeaways: real interest versus politeness
6. **Test demand cheaply** – set a target, a landing page outline, pick where to share it, record what happened
7. **Plan a first version** – the smallest sellable version, rough costs and a starting price
8. **Set up the business** – a UK checklist (registration, tax basics, Making Tax Digital, insurance, data protection) with links to GOV.UK
9. **Find support & funding** – hand-checked free help, grants and loans across the UK, with Sheffield and South Yorkshire in depth

Stage 8 and 9 content lives in `src/data/ukSetup.ts` and `src/data/supportSchemes.ts`. Every entry has a source link, a "last checked" date and a "re-check by" date; the app flags entries past their re-check date.

### AI drafting is optional

Everything above works without any AI model: the journey, progress, checklists and directory are plain code, and stages 4–7 offer fixed templates and manual entry. An **AI drafting** switch in the sidebar (off by default) adds suggestions: pulling problems out of notes, suggesting ideas, a tailored conversation guide and summary, a landing page prompt and a first-version plan. AI never decides an obligation, a deadline or an eligibility result.

The AI step happens to use the Claude API today, but it doesn't have to: every call goes through one backend endpoint (`backend/services/llm.py`), so the model can be swapped for another provider or removed.

Also included: a **cost dashboard** (AI spend by model and cache savings) and a **pipeline runner** (the research flow as a resumable DAG with live progress over SSE).

## Roadmap: an explainable rules engine

The next major piece is a deterministic rules engine, written in plain TypeScript with no AI involved, that takes a founder's profile and an "as of" date and works out:

- **Obligations:** what they must do and by when (Self Assessment registration, Making Tax Digital start date, the VAT threshold test, Corporation Tax, data protection fee, employers' liability)
- **Support eligibility:** eligible, not eligible or unknown for each scheme, with the reasons

Every answer will come with an explanation trace citing the official source. The hard parts are rules that change on fixed dates (answering "as of" any date, using 6 April tax years and look-back rules), conflicting and overlapping rules (announced versus in force, national versus local, exemptions), incomplete information (saying "unknown" and asking the most useful next question), and proving correctness with golden scenarios from official guidance and property-based tests.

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

Run migrations before deploying a new backend version; deploys don't run them automatically.

## Environment variables

See [`.env.example`](.env.example) (frontend) and [`backend/.env.example`](backend/.env.example) (backend) for the full list.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the frontend dev server |
| `npm run build` | Type-check and build the frontend |
| `npm run lint` | Lint the frontend |
| `npm test` | Run the frontend unit tests |
| `npm run preview` | Preview the production build |
| `npm run backend` | Start the backend (expects the venv to be active) |

## Project structure

```
├── src/                  # React frontend
│   ├── components/       # journey stages, market browser, pipeline, layout, ui
│   ├── journey/          # stage list, progress rules, saved-data migrations (plain TS, unit tested)
│   ├── data/             # market tree, example notes, UK set-up checklist, support schemes
│   ├── pages/            # journey, stage, login, cost dashboard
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
