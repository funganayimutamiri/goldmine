"""Server-Sent Events (SSE) service using Redis pub/sub."""
from __future__ import annotations

import asyncio
import json
from typing import AsyncGenerator

from db.redis import get_redis

CHANNEL_PREFIX = "goldmine:events:"


async def publish_event(
    project_id: str,
    event_type: str,
    data: dict,
):
    """Publish an event to a project's SSE channel."""
    redis = await get_redis()
    channel = f"{CHANNEL_PREFIX}{project_id}"
    message = json.dumps({
        "type": event_type,
        "data": data,
    })
    await redis.publish(channel, message)


async def publish_job_update(
    project_id: str | None,
    job_id: str,
    status: str,
    result: dict | None = None,
    error: str | None = None,
    progress: int = 0,
):
    """Publish a job status update event."""
    if not project_id:
        return
    await publish_event(project_id, "job_update", {
        "job_id": job_id,
        "status": status,
        "result": result,
        "error": error,
        "progress": progress,
    })


async def event_stream(project_id: str) -> AsyncGenerator[str, None]:
    """Generate SSE events for a project. Used by the SSE endpoint."""
    redis = await get_redis()
    pubsub = redis.pubsub()
    channel = f"{CHANNEL_PREFIX}{project_id}"

    await pubsub.subscribe(channel)

    try:
        # Send initial connection event
        yield f"event: connected\ndata: {json.dumps({'project_id': project_id})}\n\n"

        while True:
            message = await pubsub.get_message(
                ignore_subscribe_messages=True,
                timeout=1.0,
            )

            if message and message["type"] == "message":
                data = message["data"]
                if isinstance(data, bytes):
                    data = data.decode("utf-8")

                parsed = json.loads(data)
                event_type = parsed.get("type", "message")
                event_data = json.dumps(parsed.get("data", {}))

                yield f"event: {event_type}\ndata: {event_data}\n\n"
            else:
                # Send keepalive every ~15 seconds
                yield ": keepalive\n\n"
                await asyncio.sleep(1)

    except asyncio.CancelledError:
        pass
    finally:
        await pubsub.unsubscribe(channel)
        await pubsub.close()
