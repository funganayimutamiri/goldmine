from __future__ import annotations

from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException, BackgroundTasks, Depends, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, StringConstraints
from typing import Annotated, Optional
import json
import os
import uuid as _uuid
from dotenv import load_dotenv

from services.llm import (
    DEFAULT_MODEL,
    ClaudeRefusalError,
    create_message,
    raise_for_refusal,
    stream_message,
    text_of,
)
from db.config import get_db, init_db, close_db
from db.redis import get_redis, close_redis
from repositories.jobs import JobRepository
from repositories.users import UserRepository
from middleware.auth import get_current_user, get_optional_user, AuthenticatedUser

from sqlalchemy.ext.asyncio import AsyncSession

load_dotenv()

# Sentry error tracking
import sentry_sdk
sentry_dsn = os.getenv("SENTRY_DSN", "")
if sentry_dsn:
    sentry_sdk.init(
        dsn=sentry_dsn,
        traces_sample_rate=0.1,
        environment=os.getenv("ENVIRONMENT", "development"),
    )


# ============================================================================
# APP LIFECYCLE
# ============================================================================

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup/shutdown lifecycle manager."""
    # Startup
    await init_db()
    try:
        redis = await get_redis()
        await redis.ping()
        print("[startup] Redis connected")
    except Exception as e:
        print(f"[startup] Redis unavailable (non-fatal): {e}")
    print("[startup] Database initialized")
    yield
    # Shutdown
    await close_db()
    await close_redis()
    print("[shutdown] Connections closed")


app = FastAPI(title="Gold Mining Framework API", lifespan=lifespan)

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:5173",  # Vite dev server
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ============================================================================
# MODELS
# ============================================================================

class ClaudeRequest(BaseModel):
    systemPrompt: str
    userMessage: str
    maxTokens: int = 16000
    # False skips the response cache entirely (nothing is looked up or stored),
    # for requests whose input shouldn't be kept, such as interview notes
    cache: bool = True


class ClaudeResponse(BaseModel):
    text: str
    usage: dict = {}


# Pipeline models
class PipelineRunRequest(BaseModel):
    market_input: str
    selected_market: Optional[str] = None
    # The user's own research: problems, quotes and observations they collected
    research_notes: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]


class PipelineResumeRequest(BaseModel):
    run_id: str


# Project models
class ProjectCreate(BaseModel):
    name: str


class ProjectStepData(BaseModel):
    step: int
    data: dict


# ============================================================================
# ENDPOINTS
# ============================================================================

@app.get("/")
async def root():
    return {"status": "ok", "message": "Gold Mining Framework API"}


@app.get("/health")
async def health():
    """Basic health check."""
    return {"status": "healthy"}


@app.get("/health/db")
async def health_db(db: AsyncSession = Depends(get_db)):
    """Database health check."""
    try:
        from sqlalchemy import text
        await db.execute(text("SELECT 1"))
        return {"status": "healthy", "service": "postgres"}
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Database unhealthy: {e}")


@app.get("/health/redis")
async def health_redis():
    """Redis health check."""
    try:
        redis = await get_redis()
        await redis.ping()
        return {"status": "healthy", "service": "redis"}
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Redis unhealthy: {e}")


@app.get("/health/claude")
async def health_claude():
    """Claude API health check (lightweight)."""
    try:
        api_key = os.getenv("CLAUDE_API_KEY", "")
        if not api_key:
            raise HTTPException(status_code=503, detail="CLAUDE_API_KEY not configured")
        return {"status": "healthy", "service": "claude", "key_configured": True}
    except Exception as e:
        raise HTTPException(status_code=503, detail=f"Claude unhealthy: {e}")


@app.get("/api/me")
async def get_me(
    user: AuthenticatedUser = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get current user profile. Also upserts user to DB on first call."""
    repo = UserRepository(db)
    db_user = await repo.upsert(user_id=user.id, email=user.email)
    return {
        "id": str(db_user.id),
        "email": db_user.email,
        "name": db_user.name,
        "avatar_url": db_user.avatar_url,
    }


@app.get("/api/events/{project_id}")
async def sse_events(
    project_id: str,
    token: str = Query(default=""),
):
    """Server-Sent Events endpoint for real-time updates.
    Token passed as query param since EventSource doesn't support headers."""
    from services.events import event_stream

    return StreamingResponse(
        event_stream(project_id),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
            "X-Accel-Buffering": "no",
        },
    )


@app.post("/api/claude/messages")
async def claude_messages(
    request: ClaudeRequest,
    db: AsyncSession = Depends(get_db),
) -> ClaudeResponse:
    """Proxy endpoint for Claude API calls with semantic caching."""
    try:
        # Check cache first; caching is optional, so a database problem is a miss
        from services.cache import check_cache, store_in_cache
        cached = None
        if request.cache:
            try:
                cached = await check_cache(db, request.systemPrompt, request.userMessage)
            except Exception:
                await db.rollback()
        if cached:
            return ClaudeResponse(
                text=cached["text"],
                usage={
                    "inputTokens": 0,
                    "outputTokens": 0,
                    "cached": True,
                    "cacheType": cached.get("cache_type", "exact"),
                    "tokensSaved": cached.get("tokens_saved", 0),
                },
            )

        # Cache miss — call Claude
        message = await create_message(
            max_tokens=request.maxTokens,
            system=[{
                "type": "text",
                "text": request.systemPrompt,
                "cache_control": {"type": "ephemeral"},
            }],
            messages=[
                {"role": "user", "content": request.userMessage}
            ]
        )

        response_text = text_of(message)
        tokens_used = message.usage.input_tokens + message.usage.output_tokens

        # Store in cache (fire and forget)
        if request.cache:
            try:
                await store_in_cache(
                    db,
                    request.systemPrompt,
                    request.userMessage,
                    response_text,
                    DEFAULT_MODEL,
                    tokens_used,
                )
            except Exception:
                pass  # Cache storage failure is non-critical

        return ClaudeResponse(
            text=response_text,
            usage={
                "inputTokens": message.usage.input_tokens,
                "outputTokens": message.usage.output_tokens,
            }
        )
    except ClaudeRefusalError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/api/claude/stream")
async def claude_stream(request: ClaudeRequest):
    """Streaming Claude endpoint — returns SSE stream of tokens."""

    async def _generate():
        try:
            async with stream_message(
                max_tokens=request.maxTokens,
                system=request.systemPrompt,
                messages=[
                    {"role": "user", "content": request.userMessage}
                ],
            ) as stream:
                async for text in stream.text_stream:
                    yield f"data: {json.dumps({'type': 'text', 'text': text})}\n\n"

                # Send final message with usage
                final = await stream.get_final_message()
                raise_for_refusal(final)
                yield f"data: {json.dumps({'type': 'done', 'usage': {'inputTokens': final.usage.input_tokens, 'outputTokens': final.usage.output_tokens}})}\n\n"

        except Exception as e:
            yield f"data: {json.dumps({'type': 'error', 'error': str(e)})}\n\n"

    return StreamingResponse(
        _generate(),
        media_type="text/event-stream",
        headers={
            "Cache-Control": "no-cache",
            "Connection": "keep-alive",
        },
    )


@app.get("/api/cache/stats")
async def cache_stats(db: AsyncSession = Depends(get_db)):
    """Get cache hit/miss statistics."""
    from services.cache import get_cache_stats
    try:
        return await get_cache_stats(db)
    except Exception:
        # Caching is optional; report an empty cache when the database is unavailable
        await db.rollback()
        return {"total_entries": 0, "total_tokens_cached": 0, "entries_with_embeddings": 0}


# ============================================================================
# PROJECT ENDPOINTS
# ============================================================================

@app.post("/api/projects")
async def create_project(
    body: ProjectCreate,
    db: AsyncSession = Depends(get_db),
    user: Optional[AuthenticatedUser] = Depends(get_optional_user),
):
    """Create a new project."""
    from repositories.projects import ProjectRepository

    user_id = user.id if user else _uuid.UUID("00000000-0000-0000-0000-000000000000")

    # Ensure user exists in DB
    if user:
        user_repo = UserRepository(db)
        await user_repo.upsert(user_id=user.id, email=user.email)

    repo = ProjectRepository(db)
    project = await repo.create(user_id=user_id, name=body.name)
    return {
        "id": str(project.id),
        "name": project.name,
        "current_step": project.current_step,
        "status": project.status,
        "created_at": project.created_at.isoformat() if project.created_at else None,
    }


@app.get("/api/projects")
async def list_projects(
    db: AsyncSession = Depends(get_db),
    user: Optional[AuthenticatedUser] = Depends(get_optional_user),
):
    """List all projects for the current user."""
    from repositories.projects import ProjectRepository

    placeholder_user_id = user.id if user else _uuid.UUID("00000000-0000-0000-0000-000000000000")

    repo = ProjectRepository(db)
    projects = await repo.list_for_user(placeholder_user_id)
    return {
        "projects": [
            {
                "id": str(p.id),
                "name": p.name,
                "current_step": p.current_step,
                "status": p.status,
                "created_at": p.created_at.isoformat() if p.created_at else None,
                "updated_at": p.updated_at.isoformat() if p.updated_at else None,
            }
            for p in projects
        ]
    }


@app.get("/api/projects/{project_id}")
async def get_project(project_id: str, db: AsyncSession = Depends(get_db)):
    """Get a project with all step data."""
    from repositories.projects import ProjectRepository

    repo = ProjectRepository(db)
    project = await repo.get_with_data(_uuid.UUID(project_id))
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    step_data = {
        sd.step: sd.data_json for sd in (project.data or [])
    }

    return {
        "id": str(project.id),
        "name": project.name,
        "current_step": project.current_step,
        "status": project.status,
        "step_data": step_data,
        "created_at": project.created_at.isoformat() if project.created_at else None,
        "updated_at": project.updated_at.isoformat() if project.updated_at else None,
    }


@app.put("/api/projects/{project_id}/data")
async def save_project_step_data(
    project_id: str,
    body: ProjectStepData,
    db: AsyncSession = Depends(get_db),
):
    """Save wizard step data for a project."""
    from repositories.projects import ProjectRepository

    repo = ProjectRepository(db)
    project = await repo.get(_uuid.UUID(project_id))
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")

    step_data = await repo.save_step_data(
        project_id=_uuid.UUID(project_id),
        step=body.step,
        data_json=body.data,
    )

    # Update current step if advancing
    if body.step >= project.current_step:
        await repo.update(_uuid.UUID(project_id), current_step=body.step)

    return {
        "id": str(step_data.id),
        "step": step_data.step,
        "saved": True,
    }


@app.get("/api/projects/{project_id}/jobs")
async def list_project_jobs(
    project_id: str,
    db: AsyncSession = Depends(get_db),
):
    """List all jobs for a project."""
    repo = JobRepository(db)
    jobs = await repo.get_for_project(_uuid.UUID(project_id))
    return {
        "jobs": [
            {
                "id": str(j.id),
                "type": j.type,
                "status": j.status,
                "progress": j.progress,
                "error": j.error,
                "created_at": j.created_at.isoformat() if j.created_at else None,
                "completed_at": j.completed_at.isoformat() if j.completed_at else None,
            }
            for j in jobs
        ]
    }


# ============================================================================
# PIPELINE ENDPOINTS
# ============================================================================

@app.post("/api/projects/{project_id}/pipeline/run")
async def start_pipeline(
    project_id: str,
    body: PipelineRunRequest,
    background_tasks: BackgroundTasks,
    user: Optional[AuthenticatedUser] = Depends(get_optional_user),
):
    """Start a full pipeline run for a project."""
    from pipeline.executor import PipelineExecutor
    from middleware.rate_limit import rate_limit_pipeline

    # Rate limit: max 5 pipeline runs per user per day
    user_id = str(user.id) if user else "anonymous"
    await rate_limit_pipeline(user_id)

    async def _run_pipeline():
        executor = PipelineExecutor(project_id=project_id)
        await executor.execute(initial_input={
            "market_input": body.market_input,
            "selected_market": body.selected_market,
            "research_notes": body.research_notes,
        })

    background_tasks.add_task(_run_pipeline)
    return {"status": "started", "project_id": project_id}


@app.post("/api/projects/{project_id}/pipeline/resume")
async def resume_pipeline(
    project_id: str,
    body: PipelineResumeRequest,
    background_tasks: BackgroundTasks,
):
    """Resume a pipeline run from its last checkpoint."""
    from pipeline.executor import PipelineExecutor

    async def _resume_pipeline():
        executor = PipelineExecutor(
            project_id=project_id,
            resume_run_id=body.run_id,
        )
        await executor.execute()

    background_tasks.add_task(_resume_pipeline)
    return {"status": "resuming", "run_id": body.run_id}


@app.get("/api/projects/{project_id}/pipeline/runs")
async def list_pipeline_runs(
    project_id: str,
    db: AsyncSession = Depends(get_db),
):
    """List all pipeline runs for a project."""
    from sqlalchemy import select
    from db.models import PipelineRun

    result = await db.execute(
        select(PipelineRun)
        .where(PipelineRun.project_id == _uuid.UUID(project_id))
        .order_by(PipelineRun.created_at.desc())
    )
    runs = result.scalars().all()

    return {
        "runs": [
            {
                "id": str(r.id),
                "status": r.status,
                "cost_usd": r.cost_usd,
                "started_at": r.started_at.isoformat() if r.started_at else None,
                "completed_at": r.completed_at.isoformat() if r.completed_at else None,
            }
            for r in runs
        ]
    }


@app.get("/api/projects/{project_id}/pipeline/runs/{run_id}")
async def get_pipeline_run(
    project_id: str,
    run_id: str,
    db: AsyncSession = Depends(get_db),
):
    """Get detailed pipeline run with all node statuses."""
    from sqlalchemy import select
    from sqlalchemy.orm import selectinload
    from db.models import PipelineRun

    result = await db.execute(
        select(PipelineRun)
        .options(selectinload(PipelineRun.node_runs))
        .where(PipelineRun.id == _uuid.UUID(run_id))
    )
    run = result.scalar_one_or_none()

    if not run:
        raise HTTPException(status_code=404, detail="Pipeline run not found")

    return {
        "id": str(run.id),
        "status": run.status,
        "cost_usd": run.cost_usd,
        "started_at": run.started_at.isoformat() if run.started_at else None,
        "completed_at": run.completed_at.isoformat() if run.completed_at else None,
        "nodes": [
            {
                "name": nr.node_name,
                "status": nr.status,
                "model_used": nr.model_used,
                "tokens_used": nr.tokens_used,
                "cost_usd": nr.cost_usd,
                "strategy_used": nr.strategy_used,
                "error": nr.error,
                "started_at": nr.started_at.isoformat() if nr.started_at else None,
                "completed_at": nr.completed_at.isoformat() if nr.completed_at else None,
            }
            for nr in (run.node_runs or [])
        ],
    }


@app.get("/api/pipeline/dag")
async def get_pipeline_dag():
    """Get the pipeline DAG definition for frontend visualization."""
    from pipeline.dag import create_goldmine_pipeline

    dag = create_goldmine_pipeline()
    levels = dag.topological_sort()

    return {
        "nodes": [
            {
                "name": node.name,
                "model": node.model,
                "timeout": node.timeout,
                "dependencies": node.dependencies,
                "optional": node.optional,
                "fallback_strategies": node.fallback_strategies,
            }
            for node in dag.nodes.values()
        ],
        "levels": levels,
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
