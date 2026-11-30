"""Arq worker process for background jobs.

Run with: arq backend.worker.WorkerSettings
Or:       python -m arq backend.worker.WorkerSettings
"""

import os
from arq.connections import RedisSettings
from dotenv import load_dotenv

load_dotenv()

REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")


def parse_redis_url(url: str) -> RedisSettings:
    """Parse a Redis URL into arq RedisSettings."""
    from urllib.parse import urlparse
    parsed = urlparse(url)
    return RedisSettings(
        host=parsed.hostname or "localhost",
        port=parsed.port or 6379,
        password=parsed.password,
        ssl=parsed.scheme in ("rediss",),
    )


# ============================================================================
# JOB FUNCTIONS
# ============================================================================

async def recover_stale_jobs(ctx: dict):
    """Periodic task: re-queue jobs stuck in 'processing' status."""
    from db.config import async_session
    from repositories.jobs import JobRepository

    async with async_session() as session:
        repo = JobRepository(session)
        stale = await repo.get_stale_processing(max_age_seconds=300)

        for job in stale:
            await repo.update_status(job.id, "failed", error="Job timed out (stale recovery)")
            await session.commit()
            print(f"[recovery] Marked stale job {job.id} as failed")


# ============================================================================
# WORKER SETTINGS
# ============================================================================

class WorkerSettings:
    """Arq worker configuration."""

    functions = [
        recover_stale_jobs,
    ]

    cron_jobs = [
        # Recover stale jobs every 5 minutes
    ]

    redis_settings = parse_redis_url(REDIS_URL)
    max_jobs = 10
    job_timeout = 300  # 5 minute timeout per job
    retry_jobs = True
    max_tries = 3

    on_startup = None
    on_shutdown = None
