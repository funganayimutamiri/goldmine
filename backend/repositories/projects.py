"""Project repository - async CRUD for projects and project data."""
from __future__ import annotations

import uuid
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from db.models import Project, ProjectData


class ProjectRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    # ── Projects ──────────────────────────────────────────────────────

    async def create(self, user_id: uuid.UUID, name: str) -> Project:
        project = Project(
            id=uuid.uuid4(),
            user_id=user_id,
            name=name,
        )
        self.session.add(project)
        await self.session.flush()
        return project

    async def get(self, project_id: uuid.UUID) -> Project | None:
        return await self.session.get(Project, project_id)

    async def get_with_data(self, project_id: uuid.UUID) -> Project | None:
        result = await self.session.execute(
            select(Project)
            .options(selectinload(Project.data))
            .where(Project.id == project_id)
        )
        return result.scalar_one_or_none()

    async def list_for_user(self, user_id: uuid.UUID) -> list[Project]:
        result = await self.session.execute(
            select(Project)
            .where(Project.user_id == user_id)
            .order_by(Project.updated_at.desc())
        )
        return list(result.scalars().all())

    async def update(
        self,
        project_id: uuid.UUID,
        **kwargs,
    ) -> Project | None:
        project = await self.get(project_id)
        if project is None:
            return None
        for key, value in kwargs.items():
            if hasattr(project, key):
                setattr(project, key, value)
        await self.session.flush()
        return project

    async def delete(self, project_id: uuid.UUID) -> bool:
        project = await self.get(project_id)
        if project is None:
            return False
        await self.session.delete(project)
        await self.session.flush()
        return True

    # ── Project Data (wizard steps) ──────────────────────────────────

    async def save_step_data(
        self,
        project_id: uuid.UUID,
        step: int,
        data_json: dict,
    ) -> ProjectData:
        """Upsert step data for a project."""
        result = await self.session.execute(
            select(ProjectData).where(
                ProjectData.project_id == project_id,
                ProjectData.step == step,
            )
        )
        existing = result.scalar_one_or_none()

        if existing:
            existing.data_json = data_json
            await self.session.flush()
            return existing

        step_data = ProjectData(
            id=uuid.uuid4(),
            project_id=project_id,
            step=step,
            data_json=data_json,
        )
        self.session.add(step_data)
        await self.session.flush()
        return step_data

    async def get_step_data(
        self, project_id: uuid.UUID, step: int
    ) -> ProjectData | None:
        result = await self.session.execute(
            select(ProjectData).where(
                ProjectData.project_id == project_id,
                ProjectData.step == step,
            )
        )
        return result.scalar_one_or_none()

    async def get_all_step_data(self, project_id: uuid.UUID) -> list[ProjectData]:
        result = await self.session.execute(
            select(ProjectData)
            .where(ProjectData.project_id == project_id)
            .order_by(ProjectData.step)
        )
        return list(result.scalars().all())
