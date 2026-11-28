# API

Interactive docs: `http://localhost:8000/docs` (OpenAPI at `/openapi.json`).

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/health` | Service status |
| GET | `/api/v1/models` | Model catalogue with status `planned`, `prototype` or `available` |
| GET | `/api/v1/experiments` | Experiment list; `result` stays `null` until a real result exists |
| POST | `/api/v1/chat` | Chat with the configured provider |

| GET | `/api/v1/conversations` | List this browser's stored conversations |
| POST | `/api/v1/conversations` | Create a conversation |
| GET | `/api/v1/conversations/{id}` | One conversation with its messages |
| POST | `/api/v1/conversations/{id}/messages` | Store a user message, get and store the reply |
| DELETE | `/api/v1/conversations/{id}/messages` | Clear messages |
| DELETE | `/api/v1/conversations/{id}` | Delete the conversation |

Conversation routes need an `X-Client-Id` header: a random id the browser generates once. It keeps visitors'
conversations apart. **It is not authentication**: anyone who knows an id can read that list. Real accounts are a
planned step before any private data is stored.

Storage is SQLite (`AIL_DATABASE_PATH`) with versioned migrations in `app/core/db.py`. The repository class in
`app/services/conversations.py` is the seam for a PostgreSQL version.

`POST /api/v1/chat` (stateless) body: `{"messages":[{"role":"user","content":"hello"}],"assistant":"david-ai"}`.
The response includes `provider` with `kind` (`demo` or `in_house_model`) and `is_trained_model`.

Errors always look like `{"error":{"code":"...","message":"..."}}`; validation errors add `details`.

## Provider adapter contract
Implement `ChatProvider` in `services/api-gateway/app/providers/base.py`:

```python
class MyProvider:
    info = ProviderInfo(id="lab-small-1", kind="in_house_model", is_trained_model=True, note="...")
    def reply(self, messages, assistant) -> str: ...
```

Register it in `providers/registry.py` under `AIL_CHAT_PROVIDER=in_house`. `AIL_INFERENCE_URL` is reserved for a
future inference server. Today `in_house` returns HTTP 501 on purpose. Do not set `is_trained_model=True` for anything
that is not a trained model.

## Admin API

All `/api/v1/admin/*` routes require `Authorization: Bearer <AIL_ADMIN_TOKEN>`. If the variable is unset on the server, the admin API returns 503. Wrong tokens return 401.

- `GET /api/v1/admin/session` checks the token.
- `GET /api/v1/admin/stats` returns conversation, message and knowledge counts.
- `GET/POST /api/v1/admin/knowledge`, `PATCH/DELETE /api/v1/admin/knowledge/{id}` manage knowledge entries. Only published entries are used by the demo provider.
- `GET /api/v1/admin/conversations`, `GET/DELETE /api/v1/admin/conversations/{id}` review and remove stored conversations.

The admin secret is a single shared token. Serve the API over HTTPS and rotate the token if it is ever exposed. Visitor separation through `X-Client-Id` is not authentication.
