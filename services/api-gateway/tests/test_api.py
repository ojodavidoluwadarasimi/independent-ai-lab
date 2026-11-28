from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health():
    r = client.get("/health")
    assert r.status_code == 200 and r.json()["status"] == "ok"


def test_models_are_honest():
    items = client.get("/api/v1/models").json()
    assert items and all(m["status"] in {"planned", "prototype", "available"} for m in items)
    assert not any(m["status"] == "available" for m in items)  # nothing is trained yet


def test_experiments_have_no_fabricated_results():
    assert all(e["result"] is None for e in client.get("/api/v1/experiments").json())


def test_chat_labels_the_demo():
    r = client.post("/api/v1/chat", json={"messages": [{"role": "user", "content": "hello"}]})
    assert r.status_code == 200
    body = r.json()
    assert body["message"]["role"] == "assistant"
    assert body["provider"]["kind"] == "demo" and body["provider"]["is_trained_model"] is False


def test_chat_validation_error_shape():
    r = client.post("/api/v1/chat", json={"messages": []})
    assert r.status_code == 422
    assert r.json()["error"]["code"] == "validation_error"


def test_chat_last_message_must_be_user():
    r = client.post("/api/v1/chat", json={"messages": [{"role": "assistant", "content": "hi"}]})
    assert r.status_code == 422 and r.json()["error"]["code"] == "last_message_must_be_user"


def test_unknown_route_uses_error_shape():
    r = client.get("/nope")
    assert r.status_code == 404 and "error" in r.json()


def test_openapi_available():
    assert client.get("/openapi.json").status_code == 200
