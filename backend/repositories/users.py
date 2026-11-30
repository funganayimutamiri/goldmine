"""User repository - async CRUD for users."""
from __future__ import annotations

import uuid
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from db.models import User


class UserRepository:
    def __init__(self, session: AsyncSession):
        self.session = session

    async def get(self, user_id: uuid.UUID) -> User | None:
        return await self.session.get(User, user_id)

    async def get_by_email(self, email: str) -> User | None:
        result = await self.session.execute(
            select(User).where(User.email == email)
        )
        return result.scalar_one_or_none()

    async def upsert(
        self,
        user_id: uuid.UUID,
        email: str,
        name: str | None = None,
        avatar_url: str | None = None,
    ) -> User:
        """Create user if not exists, update if exists.
        Called on first login to sync Supabase Auth user to our DB."""
        user = await self.get(user_id)
        if user:
            if name is not None:
                user.name = name
            if avatar_url is not None:
                user.avatar_url = avatar_url
            await self.session.flush()
            return user

        user = User(
            id=user_id,
            email=email,
            name=name,
            avatar_url=avatar_url,
        )
        self.session.add(user)
        await self.session.flush()
        return user
