"""JWT authentication middleware using Supabase Auth."""
from __future__ import annotations

import os
import uuid
from typing import Optional
from fastapi import HTTPException, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import jwt

SUPABASE_JWT_SECRET = os.getenv("SUPABASE_JWT_SECRET", "")
ALGORITHM = "HS256"

security = HTTPBearer(auto_error=False)


class AuthenticatedUser:
    """Represents an authenticated user from a JWT token."""

    def __init__(self, id: uuid.UUID, email: str, role: str = "authenticated"):
        self.id = id
        self.email = email
        self.role = role


def _decode_token(token: str) -> dict:
    """Decode and verify a Supabase JWT token."""
    if not SUPABASE_JWT_SECRET:
        raise HTTPException(
            status_code=500,
            detail="SUPABASE_JWT_SECRET not configured"
        )
    try:
        payload = jwt.decode(
            token,
            SUPABASE_JWT_SECRET,
            algorithms=[ALGORITHM],
            audience="authenticated",
        )
        return payload
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError as e:
        raise HTTPException(status_code=401, detail=f"Invalid token: {e}")


async def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> AuthenticatedUser:
    """FastAPI dependency: extract and verify user from JWT.

    Usage:
        @app.get("/api/me")
        async def me(user: AuthenticatedUser = Depends(get_current_user)):
            return {"id": str(user.id), "email": user.email}
    """
    if credentials is None:
        raise HTTPException(status_code=401, detail="Not authenticated")

    payload = _decode_token(credentials.credentials)

    user_id = payload.get("sub")
    email = payload.get("email", "")
    role = payload.get("role", "authenticated")

    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid token payload")

    return AuthenticatedUser(
        id=uuid.UUID(user_id),
        email=email,
        role=role,
    )


async def get_optional_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> Optional[AuthenticatedUser]:
    """FastAPI dependency: extract user if token present, else None.
    Use for endpoints that work with or without auth."""
    if credentials is None:
        return None
    try:
        return await get_current_user(credentials)
    except HTTPException:
        return None
