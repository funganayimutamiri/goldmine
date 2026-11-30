"""Tests for the response cache: bound parameters, system-prompt scoping and opting out."""

import asyncio
from types import SimpleNamespace

from fastapi.testclient import TestClient

import main
from db.config import get_db
from services import cache
from services.embeddings import hash_system_prompt

FAKE_EMBEDDING = [0.1, 0.2, 0.3]


class FakeResult:
    def scalar_one_or_none(self):
        return None

    def first(self):
        return None


class FakeSession:
    """Records what the cache code executes instead of talking to Postgres."""

    def __init__(self):
        self.statements = []
        self.params = []
        self.added = []

    async def execute(self, statement, params=None):
        self.statements.append(statement)
        self.params.append(params or {})
        return FakeResult()

    def add(self, obj):
        self.added.append(obj)

    async def flush(self):
        pass

    async def rollback(self):
        pass


def _bind_names(statement) -> set[str]:
    return set(statement.compile().params)


async def _fake_embedding(_text):
    return FAKE_EMBEDDING


def test_similarity_lookup_binds_embedding_and_filters_on_system_prompt(monkeypatch):
    monkeypatch.setattr(cache, "get_embedding", _fake_embedding)
    session = FakeSession()

    result = asyncio.run(cache.check_cache(session, "system prompt", "user message"))

    assert result is None
    # First statement is the exact-hash lookup, second the similarity search
    similarity_sql, similarity_params = session.statements[1], session.params[1]
    assert {"embedding", "threshold", "system_hash"} <= _bind_names(similarity_sql)
    assert "system_hash = :system_hash" in str(similarity_sql)
    assert similarity_params["system_hash"] == hash_system_prompt("system prompt")
    assert similarity_params["embedding"] == str(FAKE_EMBEDDING)


def test_store_records_system_hash_and_binds_embedding(monkeypatch):
    monkeypatch.setattr(cache, "get_embedding", _fake_embedding)
    session = FakeSession()

    asyncio.run(
        cache.store_in_cache(session, "system prompt", "user message", "answer", "model", 42)
    )

    assert len(session.added) == 1
    assert session.added[0].system_hash == hash_system_prompt("system prompt")
    update_sql, update_params = session.statements[-1], session.params[-1]
    assert {"emb", "id"} <= _bind_names(update_sql)
    assert update_params["emb"] == str(FAKE_EMBEDDING)


def _client_with_fake_db():
    async def fake_db():
        yield FakeSession()

    main.app.dependency_overrides[get_db] = fake_db
    return TestClient(main.app)


def _fake_message():
    return SimpleNamespace(
        stop_reason="end_turn",
        content=[SimpleNamespace(type="text", text="hello")],
        usage=SimpleNamespace(input_tokens=1, output_tokens=2),
    )


def _patch_claude_and_cache(monkeypatch):
    calls = {"check": 0, "store": 0}

    async def fake_check(*_args, **_kwargs):
        calls["check"] += 1
        return None

    async def fake_store(*_args, **_kwargs):
        calls["store"] += 1

    async def fake_create_message(**_kwargs):
        return _fake_message()

    monkeypatch.setattr(cache, "check_cache", fake_check)
    monkeypatch.setattr(cache, "store_in_cache", fake_store)
    monkeypatch.setattr(main, "create_message", fake_create_message)
    return calls


def test_cache_false_skips_lookup_and_store(monkeypatch):
    calls = _patch_claude_and_cache(monkeypatch)
    client = _client_with_fake_db()
    try:
        response = client.post(
            "/api/claude/messages",
            json={"systemPrompt": "s", "userMessage": "u", "cache": False},
        )
    finally:
        main.app.dependency_overrides.clear()

    assert response.status_code == 200
    assert response.json()["text"] == "hello"
    assert calls == {"check": 0, "store": 0}


def test_cache_defaults_to_on(monkeypatch):
    calls = _patch_claude_and_cache(monkeypatch)
    client = _client_with_fake_db()
    try:
        response = client.post(
            "/api/claude/messages",
            json={"systemPrompt": "s", "userMessage": "u"},
        )
    finally:
        main.app.dependency_overrides.clear()

    assert response.status_code == 200
    assert calls == {"check": 1, "store": 1}
