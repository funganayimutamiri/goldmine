"""Self-healing strategy management with reliability scoring.

Each pipeline node can have multiple strategies (handlers) that are
ranked by reliability. If the primary fails, the executor tries fallbacks
in order of their reliability score.

Scores decay over time — yesterday's failure might work today.
"""

import time
import json
from db.redis import get_redis

STRATEGY_KEY_PREFIX = "goldmine:strategy:"
SCORE_DECAY_RATE = 0.95  # Per-hour decay
DEFAULT_SCORE = 0.5


async def get_strategy_scores(node_name: str) -> dict[str, float]:
    """Get reliability scores for all strategies of a node."""
    redis = await get_redis()
    key = f"{STRATEGY_KEY_PREFIX}{node_name}"

    data = await redis.hgetall(key)
    if not data:
        return {}

    scores: dict[str, float] = {}
    now = time.time()

    for strategy, raw in data.items():
        entry = json.loads(raw)
        score = entry["score"]
        last_updated = entry.get("updated_at", now)

        # Apply time decay
        hours_elapsed = (now - last_updated) / 3600
        decayed_score = score + (DEFAULT_SCORE - score) * (1 - SCORE_DECAY_RATE ** hours_elapsed)
        scores[strategy] = max(0.0, min(1.0, decayed_score))

    return scores


async def record_strategy_result(
    node_name: str,
    strategy_name: str,
    success: bool,
):
    """Record whether a strategy succeeded or failed.
    Updates the reliability score using exponential moving average."""
    redis = await get_redis()
    key = f"{STRATEGY_KEY_PREFIX}{node_name}"

    raw = await redis.hget(key, strategy_name)
    if raw:
        entry = json.loads(raw)
        old_score = entry["score"]
    else:
        old_score = DEFAULT_SCORE

    # EMA update: blend old score with new result
    alpha = 0.3  # Learning rate
    new_score = alpha * (1.0 if success else 0.0) + (1 - alpha) * old_score

    await redis.hset(key, strategy_name, json.dumps({
        "score": new_score,
        "updated_at": time.time(),
        "last_result": "success" if success else "failure",
    }))


async def rank_strategies(
    node_name: str,
    strategy_names: list[str],
) -> list[str]:
    """Rank strategies by reliability score (highest first)."""
    scores = await get_strategy_scores(node_name)

    # Assign default scores to unknown strategies
    for name in strategy_names:
        if name not in scores:
            scores[name] = DEFAULT_SCORE

    return sorted(strategy_names, key=lambda s: scores.get(s, DEFAULT_SCORE), reverse=True)


async def get_all_strategy_stats() -> dict:
    """Get all strategy reliability stats for monitoring."""
    redis = await get_redis()
    keys = []

    async for key in redis.scan_iter(f"{STRATEGY_KEY_PREFIX}*"):
        keys.append(key)

    stats = {}
    for key in keys:
        node_name = key.replace(STRATEGY_KEY_PREFIX, "")
        data = await redis.hgetall(key)
        node_stats = {}
        for strategy, raw in data.items():
            entry = json.loads(raw)
            node_stats[strategy] = {
                "score": entry["score"],
                "last_result": entry.get("last_result"),
                "updated_at": entry.get("updated_at"),
            }
        stats[node_name] = node_stats

    return stats
