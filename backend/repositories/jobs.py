"""Job repository - async CRUD for background jobs."""
from __future__ import annotations

import uuid
from datetime import datetime, timezone
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from db.models import Job


class JobRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def create(
        self,
        job_type: str,
        project_id: uuid.UUID | None = None,
    ) -> Job:
        job = Job(
            id=uuid.uuid4(),
            project_id=project_id,
            type=job_type,
            status="pending",
        )
        self.session.add(job)
        await self.session.flush()
        return job

    async def get(self, job_id: uuid.UUID) -> Job | None:
        return await self.session.get(Job, job_id)

    async def get_by_status(self, status: str, limit: int = 100) -> list[Job]:
        result = await self.session.execute(
            select(Job).where(Job.status == status).limit(limit)
        )
        return list(result.scalars().all())

    async def update_status(
        self,
        job_id: uuid.UUID,
        status: str,
        result_json: dict | None = None,
        error: str | None = None,
        progress: int | None = None,
    ) -> Job | None:
        job = await self.get(job_id)
        if job is None:
            return None

        job.status = status
        if result_json is not None:
            job.result_json = result_json
        if error is not None:
            job.error = error
        if progress is not None:
            job.progress = progress
        if status in ("completed", "failed"):
            job.completed_at = datetime.now(timezone.utc)

        await self.session.flush()
        return job

    async def get_stale_processing(self, max_age_seconds: int = 300) -> list[Job]:
        """Find jobs stuck in 'processing' for too long (for recovery)."""
        cutoff = datetime.now(timezone.utc)
        result = await self.session.execute(
            select(Job).where(
                Job.status == "processing",
                Job.created_at < cutoff,
            )
        )
        return list(result.scalars().all())

    async def get_for_project(self, project_id: uuid.UUID) -> list[Job]:
        result = await self.session.execute(
            select(Job)
            .where(Job.project_id == project_id)
            .order_by(Job.created_at.desc())
        )
        return list(result.scalars().all())
