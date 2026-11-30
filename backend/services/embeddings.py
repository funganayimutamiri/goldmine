"""Embedding service using OpenAI text-embedding-3-small."""

import os
import hashlib
import aiohttp

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
EMBEDDING_MODEL = "text-embedding-3-small"
EMBEDDING_DIM = 1536


async def get_embedding(text: str) -> list[float] | None:
    """Get embedding vector for a text string.
    Returns None if OpenAI key is not configured."""
    if not OPENAI_API_KEY:
        return None

    async with aiohttp.ClientSession() as session:
        async with session.post(
            "https://api.openai.com/v1/embeddings",
            json={
                "model": EMBEDDING_MODEL,
                "input": text,
            },
            headers={
                "Authorization": f"Bearer {OPENAI_API_KEY}",
                "Content-Type": "application/json",
            },
        ) as resp:
            if resp.status != 200:
                return None
            data = await resp.json()
            return data["data"][0]["embedding"]


def hash_prompt(system_prompt: str, user_message: str) -> str:
    """Create a deterministic hash of a prompt for exact-match lookup."""
    combined = f"{system_prompt}|||{user_message}"
    return hashlib.sha256(combined.encode()).hexdigest()


def hash_system_prompt(system_prompt: str) -> str:
    """Hash of the system prompt alone, so similarity matches stay within one prompt."""
    return hashlib.sha256(system_prompt.encode()).hexdigest()
