import pytest
from fastapi.testclient import TestClient

from app.api.deps import get_knowledge, get_repo
from app.core import db
from app.main import app
from app.services.conversations import SqliteConversationRepository
from app.services.knowledge import KnowledgeRepository

A = {"X-Client-Id": "client-aaaaaaaaaaaaaaaa"}
B = {"X-Client-Id": "client-bbbbbbbbbbbbbbbb"}


@pytest.fixture()
def client():
    conn = db.connect(":memory:")
    repo = SqliteConversationRepository(conn)
    kb = KnowledgeRepository(conn)
    app.dependency_overrides[get_repo] = lambda: repo
    app.dependency_overrides[get_knowledge] = lambda: kb
    yield TestClient(app)
    app.dependency_overrides.clear()


def test_requires_client_id(client):
    r = client.get("/api/v1/conversations")
    assert r.status_code == 400 and r.json()["error"]["code"] == "missing_client_id"


def test_create_list_and_send_message_persists(client):
    c = client.post("/api/v1/conversations", json={}, headers=A).json()
    r = client.post(f"/api/v1/conversations/{c['id']}/messages", json={"content": "hello there"}, headers=A)
    assert r.status_code == 200
    body = r.json()
    assert body["assistant_message"]["role"] == "assistant"
    assert body["assistant_message"]["is_trained_model"] is False
    assert body["conversation"]["title"] == "hello there"
    detail = client.get(f"/api/v1/conversations/{c['id']}", headers=A).json()
    assert [m["role"] for m in detail["messages"]] == ["user", "assistant"]
    listed = client.get("/api/v1/conversations", headers=A).json()
    assert listed[0]["message_count"] == 2


def test_visitors_cannot_see_each_others_conversations(client):
    c = client.post("/api/v1/conversations", json={}, headers=A).json()
    assert client.get("/api/v1/conversations", headers=B).json() == []
    assert client.get(f"/api/v1/conversations/{c['id']}", headers=B).status_code == 404


def test_clear_and_delete(client):
    c = client.post("/api/v1/conversations", json={}, headers=A).json()
    client.post(f"/api/v1/conversations/{c['id']}/messages", json={"content": "hi"}, headers=A)
    assert client.delete(f"/api/v1/conversations/{c['id']}/messages", headers=A).status_code == 204
    assert client.get(f"/api/v1/conversations/{c['id']}", headers=A).json()["messages"] == []
    assert client.delete(f"/api/v1/conversations/{c['id']}", headers=A).status_code == 204
    assert client.get(f"/api/v1/conversations/{c['id']}", headers=A).status_code == 404


def test_message_validation(client):
    c = client.post("/api/v1/conversations", json={}, headers=A).json()
    r = client.post(f"/api/v1/conversations/{c['id']}/messages", json={"content": ""}, headers=A)
    assert r.status_code == 422


def test_data_survives_a_new_connection(tmp_path):
    path = str(tmp_path / "t.sqlite3")
    repo = SqliteConversationRepository(db.connect(path))
    c = repo.create("client-aaaaaaaaaaaaaaaa", "kept")
    again = SqliteConversationRepository(db.connect(path))
    assert again.list("client-aaaaaaaaaaaaaaaa")[0].id == c.id
