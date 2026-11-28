"""PostgreSQL (Supabase) support.

The repositories are written in plain SQL with `?` placeholders. PgConnection adapts a psycopg connection to the small
subset of the sqlite3 interface they use, so the same repository classes run on either database.
The Postgres schema deliberately uses TEXT timestamps and INTEGER flags to stay identical to SQLite.
"""
from __future__ import annotations

from typing import Any

PG_MIGRATIONS: list[str] = [
    """
    CREATE TABLE conversations (
        id          TEXT PRIMARY KEY,
        client_id   TEXT NOT NULL,
        title       TEXT NOT NULL,
        created_at  TEXT NOT NULL,
        updated_at  TEXT NOT NULL
    );
    CREATE INDEX idx_conversations_client ON conversations (client_id, updated_at DESC);
    CREATE TABLE messages (
        id                  BIGSERIAL PRIMARY KEY,
        conversation_id     TEXT NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
        role                TEXT NOT NULL CHECK (role IN ('user','assistant','system')),
        content             TEXT NOT NULL,
        provider_id         TEXT,
        provider_kind       TEXT,
        is_trained_model    INTEGER,
        created_at          TEXT NOT NULL
    );
    CREATE INDEX idx_messages_conversation ON messages (conversation_id, id);
    """,
    """
    CREATE TABLE knowledge_entries (
        id          TEXT PRIMARY KEY,
        title       TEXT NOT NULL,
        topic       TEXT NOT NULL,
        content     TEXT NOT NULL,
        published   INTEGER NOT NULL DEFAULT 0,
        created_at  TEXT NOT NULL,
        updated_at  TEXT NOT NULL
    );
    CREATE INDEX idx_knowledge_published ON knowledge_entries (published, updated_at DESC);
    """,
]


def translate(sql: str) -> str:
    """sqlite style `?` placeholders to psycopg `%s`. Literal percent signs are escaped first."""
    return sql.replace("%", "%%").replace("?", "%s")


class Row(dict):
    """A dict that also supports row[0], like sqlite3.Row."""

    def __getitem__(self, key: Any) -> Any:
        if isinstance(key, int):
            return list(self.values())[key]
        return super().__getitem__(key)


class _Cursor:
    def __init__(self, cur: Any, lastrowid: int | None = None) -> None:
        self._cur = cur
        self.lastrowid = lastrowid

    @property
    def rowcount(self) -> int:
        return self._cur.rowcount

    def fetchone(self) -> Row | None:
        r = self._cur.fetchone()
        return Row(r) if r is not None else None

    def fetchall(self) -> list[Row]:
        return [Row(r) for r in self._cur.fetchall()]


class PgConnection:
    def __init__(self, raw: Any) -> None:
        self.raw = raw

    def execute(self, sql: str, params: tuple[Any, ...] = ()) -> _Cursor:
        returning = sql.lstrip().upper().startswith("INSERT INTO MESSAGES")
        text = translate(sql) + (" RETURNING id" if returning else "")
        cur = self.raw.execute(text, params)
        if returning:
            row = cur.fetchone()
            return _Cursor(cur, lastrowid=row["id"])
        return _Cursor(cur)

    def commit(self) -> None:
        self.raw.commit()


def connect_pg(url: str) -> PgConnection:
    import psycopg
    from psycopg.rows import dict_row

    raw = psycopg.connect(url, row_factory=dict_row, prepare_threshold=None, connect_timeout=10)
    conn = PgConnection(raw)
    conn.execute("CREATE TABLE IF NOT EXISTS schema_version (version INTEGER NOT NULL)")
    current = conn.execute("SELECT COALESCE(MAX(version), 0) AS v FROM schema_version").fetchone()["v"]
    for i, sql in enumerate(PG_MIGRATIONS[current:], start=current + 1):
        for stmt in [s.strip() for s in sql.split(";") if s.strip()]:
            conn.execute(stmt)
        conn.execute("INSERT INTO schema_version (version) VALUES (?)", (i,))
        conn.commit()
    conn.commit()
    return conn
  
