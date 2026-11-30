"""Tests for the Goldmine pipeline definition and the pain point handler."""

import asyncio
from types import SimpleNamespace

import pytest

from pipeline import handlers
from pipeline.dag import create_goldmine_pipeline


def test_pipeline_has_four_nodes_in_order():
    dag = create_goldmine_pipeline()

    assert dag.validate() == []
    assert dag.topological_sort() == [
        ["market_expand"],
        ["pain_points"],
        ["business_ideas"],
        ["landing_page"],
    ]
    for node in dag.nodes.values():
        module, _, name = node.handler.rpartition(".")
        assert module == "pipeline.handlers"
        assert callable(getattr(handlers, name))


def test_pain_points_requires_research_notes():
    node_input = {"pipeline": {"research_notes": "   "}, "dependencies": {}}

    with pytest.raises(ValueError, match="No research notes"):
        asyncio.run(handlers.extract_pain_points(node_input, "claude-sonnet-5-5"))


def test_pain_points_sends_notes_and_market(monkeypatch):
    sent = {}

    async def fake_create_message(**kwargs):
        sent.update(kwargs)
        return SimpleNamespace(
            stop_reason="end_turn",
            content=[SimpleNamespace(type="text", text="Summary of problems")],
            usage=SimpleNamespace(input_tokens=10, output_tokens=5),
        )

    monkeypatch.setattr(handlers, "create_message", fake_create_message)
    node_input = {
        "pipeline": {"research_notes": "Parents say meal planning takes hours."},
        "dependencies": {"market_expand": {"selected": "Family meal planning"}},
    }

    result = asyncio.run(handlers.extract_pain_points(node_input, "claude-sonnet-5-5"))

    assert result == {"pain_points": "Summary of problems", "_tokens": 15}
    user_message = sent["messages"][0]["content"]
    assert "Market: Family meal planning" in user_message
    assert "Parents say meal planning takes hours." in user_message
