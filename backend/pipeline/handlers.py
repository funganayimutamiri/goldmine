"""Pipeline node handlers - each function processes one DAG node.

All handlers follow the signature:
    async def handler(input: dict, model_id: str) -> dict
"""

from .prompts import (
    MARKET_EXPANDER_PROMPT,
    PAIN_POINT_PROMPT,
    BUSINESS_IDEA_PROMPT,
    LANDING_PAGE_PROMPT,
)

from services.llm import create_message, text_of


async def expand_market(input: dict, model_id: str) -> dict:
    """Node: market_expand — Expand user's market input into hierarchy."""
    pipeline_input = input.get("pipeline", {})
    market_input = pipeline_input.get("market_input", "")

    if not market_input:
        return {"expanded": "", "selected": "", "_tokens": 0}

    message = await create_message(
        model=model_id,
        max_tokens=16000,
        system=MARKET_EXPANDER_PROMPT,
        messages=[{"role": "user", "content": market_input}],
    )

    text = text_of(message)
    tokens = message.usage.input_tokens + message.usage.output_tokens

    # Auto-select first niche from the expansion
    lines = [line.strip() for line in text.split("\n") if line.strip().startswith("- ")]
    selected = lines[2] if len(lines) > 2 else (lines[0] if lines else market_input)
    selected = selected.lstrip("- ").strip()

    return {
        "expanded": text,
        "selected": selected,
        "_tokens": tokens,
    }


async def extract_pain_points(input: dict, model_id: str) -> dict:
    """Node: pain_points — Analyze the user's own research notes for pain points."""
    pipeline_input = input.get("pipeline", {})
    notes = (pipeline_input.get("research_notes") or "").strip()
    if not notes:
        raise ValueError(
            "No research notes provided. Add the problems, quotes and observations "
            "you collected before running the analysis."
        )

    deps = input.get("dependencies", {})
    market = (
        pipeline_input.get("selected_market")
        or deps.get("market_expand", {}).get("selected", "")
    )
    context = f"Market: {market}\n\n" if market else ""

    message = await create_message(
        model=model_id,
        max_tokens=16000,
        system=PAIN_POINT_PROMPT,
        messages=[{"role": "user", "content": f"{context}Research notes:\n{notes}"}],
    )

    tokens = message.usage.input_tokens + message.usage.output_tokens
    return {"pain_points": text_of(message), "_tokens": tokens}


async def generate_business_ideas(input: dict, model_id: str) -> dict:
    """Node: business_ideas — Generate solutions from pain points."""
    deps = input.get("dependencies", {})
    pain_points = deps.get("pain_points", {}).get("pain_points", "")

    if not pain_points:
        return {"ideas": "No pain points to analyze.", "_tokens": 0}

    message = await create_message(
        model=model_id,
        max_tokens=16000,
        system=BUSINESS_IDEA_PROMPT,
        messages=[{"role": "user", "content": f"Based on these pain points:\n\n{pain_points}"}],
    )

    tokens = message.usage.input_tokens + message.usage.output_tokens
    return {"ideas": text_of(message), "_tokens": tokens}


async def generate_landing_page(input: dict, model_id: str) -> dict:
    """Node: landing_page — Generate landing page prompt."""
    deps = input.get("dependencies", {})
    ideas = deps.get("business_ideas", {}).get("ideas", "")
    pain_points = deps.get("pain_points", {}).get("pain_points", "")

    context = f"Pain Points:\n{pain_points}\n\nBusiness Ideas:\n{ideas}"

    message = await create_message(
        model=model_id,
        max_tokens=16000,
        system=LANDING_PAGE_PROMPT,
        messages=[{"role": "user", "content": context}],
    )

    tokens = message.usage.input_tokens + message.usage.output_tokens
    return {"landing_page_prompt": text_of(message), "_tokens": tokens}
