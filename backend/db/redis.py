"""Redis connection management using Upstash Redis."""
from __future__ import annotations

import os
from redis.asyncio import Redis


REDIS_URL = os.getenv("REDIS_URL", "redis://localhost:6379")

redis_client: Redis | None = None


async def get_redis() -> Redis:
    """Get or create the Redis connection."""
    global redis_client
    if redis_client is None:
        redis_client = Redis.from_url(
            REDIS_URL,
            decode_responses=True,
            socket_connect_timeout=5,
            retry_on_timeout=True,
        )
    return redis_client


async def close_redis():
    """Close the Redis connection on shutdown."""
    global redis_client
    if redis_client is not None:
        await redis_client.close()
        redis_client = None
