"""Semantic response caching using pgvector cosine similarity.

Before calling Claude, check if a similar prompt was already answered.
Cache hit = instant response at $0 cost.
Cache miss = call Claude, store response + embedding for future hits.
"""
from __future__ import annotations

import uuid
from sqlalchemy import select, text
from sqlalchemy.ext.asyncio import AsyncSession

from db.models import PromptCache
from .embeddings import get_embedding, hash_prompt, hash_system_prompt

# Minimum cosine similarity for a cache hit
SIMILARITY_THRESHOLD = 0.92


async def check_cache(
    session: AsyncSession,
    system_prompt: str,
    user_message: str,
) -> dict | None:
    """Check for a cached response.

    Strategy:
    1. Exact hash match (instant, free)
    2. Semantic similarity via pgvector (if embeddings available)
    """
    prompt_hash = hash_prompt(system_prompt, user_message)

    # 1. Exact match
    result = await session.execute(
        select(PromptCache).where(PromptCache.prompt_hash == prompt_hash)
    )
    cached = result.scalar_one_or_none()
    if cached:
        return {
            "text": cached.response_text,
            "model": cached.model,
            "cached": True,
            "cache_type": "exact",
            "tokens_saved": cached.tokens_used,
        }

    # 2. Semantic similarity (requires embeddings), only among answers to the
    #    same system prompt so one prompt can't return another prompt's answer
    embedding = await get_embedding(user_message)
    if embedding is not None:
        # pgvector cosine similarity search
        embedding_str = str(embedding)
        result = await session.execute(
            text("""
                SELECT id, response_text, model, tokens_used,
                       1 - (embedding <=> CAST(:embedding AS vector)) as similarity
                FROM prompt_cache
                WHERE embedding IS NOT NULL
                  AND system_hash = :system_hash
                  AND 1 - (embedding <=> CAST(:embedding AS vector)) > :threshold
                ORDER BY embedding <=> CAST(:embedding AS vector)
                LIMIT 1
            """),
            {
                "embedding": embedding_str,
                "system_hash": hash_system_prompt(system_prompt),
                "threshold": SIMILARITY_THRESHOLD,
            },
        )
        row = result.first()
        if row:
            return {
                "text": row.response_text,
                "model": row.model,
                "cached": True,
                "cache_type": "semantic",
                "similarity": float(row.similarity),
                "tokens_saved": row.tokens_used,
            }

    return None


async def store_in_cache(
    session: AsyncSession,
    system_prompt: str,
    user_message: str,
    response_text: str,
    model: str,
    tokens_used: int,
):
    """Store a Claude response in the cache with its embedding."""
    prompt_hash = hash_prompt(system_prompt, user_message)

    # Check if already cached (avoid duplicates)
    result = await session.execute(
        select(PromptCache).where(PromptCache.prompt_hash == prompt_hash)
    )
    if result.scalar_one_or_none():
        return

    # Get embedding for semantic search
    embedding = await get_embedding(user_message)

    entry = PromptCache(
        id=uuid.uuid4(),
        prompt_hash=prompt_hash,
        system_hash=hash_system_prompt(system_prompt),
        prompt_text=user_message[:2000],  # Truncate for storage
        response_text=response_text,
        model=model,
        tokens_used=tokens_used,
    )

    # Set embedding if available (raw SQL for pgvector)
    if embedding is not None:
        session.add(entry)
        await session.flush()
        await session.execute(
            text("UPDATE prompt_cache SET embedding = CAST(:emb AS vector) WHERE id = :id"),
            {"emb": str(embedding), "id": entry.id},
        )
    else:
        session.add(entry)

    await session.flush()


async def get_cache_stats(session: AsyncSession) -> dict:
    """Get cache statistics."""
    result = await session.execute(
        text("""
            SELECT
                COUNT(*) as total_entries,
                COALESCE(SUM(tokens_used), 0) as total_tokens_cached,
                COUNT(CASE WHEN embedding IS NOT NULL THEN 1 END) as entries_with_embeddings
            FROM prompt_cache
        """)
    )
    row = result.first()

    return {
        "total_entries": row.total_entries if row else 0,
        "total_tokens_cached": row.total_tokens_cached if row else 0,
        "entries_with_embeddings": row.entries_with_embeddings if row else 0,
    }
