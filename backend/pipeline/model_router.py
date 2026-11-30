"""Cost-aware model routing for pipeline nodes."""
from __future__ import annotations

from dataclasses import dataclass

# Pricing per 1M tokens (as of Nov 2026)
MODEL_PRICING = {
    "haiku": {"input": 1.0, "output": 5.0},
    "sonnet": {"input": 2.0, "output": 10.0},
    "opus": {"input": 4.0, "output": 20.0},
}

MODEL_IDS = {
    "haiku": "claude-haiku-4-5",
    "sonnet": "claude-sonnet-5-5",
    "opus": "claude-opus-5-5",
}


@dataclass
class CostEstimate:
    model: str
    model_id: str
    input_cost_per_1m: float
    output_cost_per_1m: float


def get_model_id(tier: str) -> str:
    """Get the Claude model ID for a given tier."""
    return MODEL_IDS.get(tier, MODEL_IDS["sonnet"])


def estimate_cost(
    model_tier: str,
    input_tokens: int,
    output_tokens: int,
) -> float:
    """Estimate cost in USD for a given model and token counts."""
    pricing = MODEL_PRICING.get(model_tier, MODEL_PRICING["sonnet"])
    input_cost = (input_tokens / 1_000_000) * pricing["input"]
    output_cost = (output_tokens / 1_000_000) * pricing["output"]
    return input_cost + output_cost


def select_model(
    task_type: str,
    budget_remaining: float | None = None,
) -> str:
    """Select the optimal model tier for a task type.

    Task routing logic:
    - classification, formatting, data extraction → haiku (cheapest)
    - generation, analysis, creative → sonnet
    - complex reasoning, quality-critical → opus

    If budget is low, auto-downgrade one tier.
    """
    task_model_map = {
        # Haiku tasks
        "classify": "haiku",
        "format": "haiku",
        "extract": "haiku",
        "validate": "haiku",
        "summarize": "haiku",
        # Sonnet tasks
        "generate": "sonnet",
        "analyze": "sonnet",
        "expand": "sonnet",
        "create": "sonnet",
        # Opus tasks
        "reason": "opus",
        "evaluate": "opus",
    }

    tier = task_model_map.get(task_type, "sonnet")

    # Budget-aware downgrading
    if budget_remaining is not None and budget_remaining < 0.10:
        downgrade = {"opus": "sonnet", "sonnet": "haiku", "haiku": "haiku"}
        tier = downgrade[tier]

    return tier
