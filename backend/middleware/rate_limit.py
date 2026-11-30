"""Rate limiting middleware using Redis."""

from fastapi import HTTPException

from db.redis import get_redis


async def check_rate_limit(
    key: str,
    max_requests: int,
    window_seconds: int,
) -> bool:
    """Check if a rate limit has been exceeded.
    Returns True if within limit, raises 429 if exceeded."""
    try:
        redis = await get_redis()
        redis_key = f"ratelimit:{key}"

        current = await redis.get(redis_key)
        if current and int(current) >= max_requests:
            ttl = await redis.ttl(redis_key)
            raise HTTPException(
                status_code=429,
                detail=f"Rate limit exceeded. Try again in {ttl} seconds.",
                headers={"Retry-After": str(ttl)},
            )

        pipe = redis.pipeline()
        pipe.incr(redis_key)
        pipe.expire(redis_key, window_seconds)
        await pipe.execute()

        return True
    except HTTPException:
        raise
    except Exception:
        # If Redis is down, allow the request
        return True


async def rate_limit_pipeline(user_id: str):
    """Rate limit: max 5 pipeline runs per user per day."""
    await check_rate_limit(
        key=f"pipeline:{user_id}",
        max_requests=5,
        window_seconds=86400,  # 24 hours
    )


async def rate_limit_auth(ip: str):
    """Rate limit: max 10 auth attempts per IP per minute."""
    await check_rate_limit(
        key=f"auth:{ip}",
        max_requests=10,
        window_seconds=60,
    )
