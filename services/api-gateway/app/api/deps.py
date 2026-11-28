from __future__ import annotations

import hmac
from functools import lru_cache

from fastapi import Depends, Header

from app.core import db
from app.core.config import Settings
from app.core.errors import ApiError
from app.services.conversations import SqliteConversationRepository
from app.services.knowledge import KnowledgeRepository


@lru_cache(maxsize=4)
def _conn(path: str, url: str = ""):
    """Postgres when AIL_DATABASE_URL is set (for example a Supabase connection string), otherwise SQLite."""
    if url:
        from app.core.pg import connect_pg

        return connect_pg(url)
    return db.connect(path)


def _settings() -> Settings:
    from app.api.routes import get_settings

    return get_settings()


def get_repo(settings: Settings = Depends(_settings)) -> SqliteConversationRepository:
    return SqliteConversationRepository(_conn(settings.database_path, settings.database_url))


def get_knowledge(settings: Settings = Depends(_settings)) -> KnowledgeRepository:
    return KnowledgeRepository(_conn(settings.database_path, settings.database_url))


def require_admin(authorization: str | None = Header(default=None), settings: Settings = Depends(_settings)) -> None:
    """Admin access is a single secret (AIL_ADMIN_TOKEN) sent as a Bearer token. Use HTTPS in production.
    If no token is configured the admin API stays switched off rather than open."""
    if not settings.admin_token:
        raise ApiError(503, "admin_disabled", "The admin portal is off. Set AIL_ADMIN_TOKEN on the server to enable it.")
    supplied = (authorization or "").removeprefix("Bearer ").strip()
    if not supplied or not hmac.compare_digest(supplied.encode(), settings.admin_token.encode()):
        raise ApiError(401, "unauthorized", "The admin token is missing or wrong.")
