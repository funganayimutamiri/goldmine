"""Shared helpers for calling the Claude API."""

from __future__ import annotations

import os
from functools import lru_cache

import anthropic

DEFAULT_MODEL = "claude-sonnet-5-5"

# Server-side refusal fallback: the API retries a declined request on another
# model inside the same call. Claude API only; not accepted by Haiku.
_FALLBACK_BETA = "server-side-fallback-2026-07-01"
_FALLBACK_MODELS = {"claude-sonnet-5-5", "claude-opus-5-5"}


class ClaudeRefusalError(Exception):
    """The model declined the request (stop_reason == "refusal")."""

    def __init__(self, category: str | None):
        self.category = category
        super().__init__(
            f"The model declined this request (category: {category or 'unspecified'}). "
            "Try rephrasing the input."
        )


@lru_cache(maxsize=1)
def _async_client() -> anthropic.AsyncAnthropic:
    # Created lazily so CLAUDE_API_KEY is read after load_dotenv() runs
    return anthropic.AsyncAnthropic(api_key=os.getenv("CLAUDE_API_KEY"))


def _request_params(model: str, effort: str) -> dict:
    """Options that depend on the model. Haiku 4.5 rejects effort and fallbacks."""
    if model.startswith("claude-haiku"):
        return {}
    params: dict = {"output_config": {"effort": effort}}
    if model in _FALLBACK_MODELS:
        params["betas"] = [_FALLBACK_BETA]
        params["fallbacks"] = "default"
    return params


async def create_message(*, model: str = DEFAULT_MODEL, effort: str = "low", **kwargs):
    """Send a Messages API request with the model-appropriate options."""
    return await _async_client().beta.messages.create(
        model=model, **_request_params(model, effort), **kwargs
    )


def stream_message(*, model: str = DEFAULT_MODEL, effort: str = "low", **kwargs):
    """Streaming variant of create_message; use as an async context manager."""
    return _async_client().beta.messages.stream(
        model=model, **_request_params(model, effort), **kwargs
    )


def raise_for_refusal(message) -> None:
    if message.stop_reason == "refusal":
        details = getattr(message, "stop_details", None)
        raise ClaudeRefusalError(getattr(details, "category", None))


def text_of(message) -> str:
    """Return the response text. Responses can start with thinking blocks, so
    read text blocks by type rather than content[0]."""
    raise_for_refusal(message)
    return "".join(block.text for block in message.content if block.type == "text")
