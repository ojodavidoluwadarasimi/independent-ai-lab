import pytest
from fastapi.testclient import TestClient

from app.api.deps import _settings, get_knowledge, get_repo
from app.core import db
from app.core.config import Settings
from app.main import app
from app.services.conversations import SqliteConversationRepository
from app.services.knowledge import KnowledgeRepository

ADMIN = {"Authorization": "Bearer test-admin-token-123"}
USER = {"X-Client-Id": "client-aaaaaaaaaaaaaaaa"}


@pytest.fixture()
def client():
    conn = db.connect(":memory:")
    repo, kb = SqliteConversationRepository(conn), KnowledgeRepository(conn)
    app.dependency_overrides[get_repo] = lambda: repo
    app.dependency_overrides[get_knowledge] = lambda: kb
    app.dependency_overrides[_settings] = lambda: Settings(admin_token="test-admin-token-123")
    yield TestClient(app)
    app.dependency_overrides.clear()


def test_admin_is_off_without_a_token():
    app.dependency_overrides[_settings] = lambda: Settings(admin_token="")
    try:
        r = TestClient(app).get("/api/v1/admin/stats")
        assert r.status_code == 503 and r.json()["error"]["code"] == "admin_disabled"
    finally:
        app.dependency_overrides.clear()


def test_admin_rejects_missing_or_wrong_token(client):
    assert client.get("/api/v1/admin/stats").status_code == 401
    assert client.get("/api/v1/admin/stats", headers={"Authorization": "Bearer nope"}).status_code == 401


def test_knowledge_crud(client):
    c = client.post("/api/v1/admin/knowledge", json={"title": "Services", "topic": "services", "content": "Short product videos for brands."}, headers=ADMIN)
    assert c.status_code == 201 and c.json()["published"] is False
    eid = c.json()["id"]
    p = client.patch(f"/api/v1/admin/knowledge/{eid}", json={"published": True}, headers=ADMIN)
    assert p.json()["published"] is True
    assert len(client.get("/api/v1/admin/knowledge", headers=ADMIN).json()) == 1
    assert client.get("/api/v1/admin/stats", headers=ADMIN).json()["knowledge_published"] == 1
    assert client.delete(f"/api/v1/admin/knowledge/{eid}", headers=ADMIN).status_code == 204
    assert client.patch(f"/api/v1/admin/knowledge/{eid}", json={"title": "x"}, headers=ADMIN).status_code == 404


def test_chat_uses_only_published_knowledge(client):
    e = client.post("/api/v1/admin/knowledge", json={"title": "Pricing", "topic": "pricing", "content": "Prices are agreed per project."}, headers=ADMIN).json()
    conv = client.post("/api/v1/conversations", json={}, headers=USER).json()
    ask = lambda: client.post(f"/api/v1/conversations/{conv['id']}/messages", json={"content": "What about pricing?"}, headers=USER).json()["assistant_message"]["content"]  # noqa: E731
    assert "Prices are agreed" not in ask()  # draft entries are never used
    client.patch(f"/api/v1/admin/knowledge/{e['id']}", json={"published": True}, headers=ADMIN)
    answer = ask()
    assert "Prices are agreed per project." in answer and "Source: Pricing" in answer


def test_admin_can_review_and_delete_conversations(client):
    conv = client.post("/api/v1/conversations", json={}, headers=USER).json()
    client.post(f"/api/v1/conversations/{conv['id']}/messages", json={"content": "hello"}, headers=USER)
    listed = client.get("/api/v1/admin/conversations", headers=ADMIN).json()
    assert listed[0]["message_count"] == 2
    assert len(client.get(f"/api/v1/admin/conversations/{conv['id']}", headers=ADMIN).json()["messages"]) == 2
    assert client.delete(f"/api/v1/admin/conversations/{conv['id']}", headers=ADMIN).status_code == 204
