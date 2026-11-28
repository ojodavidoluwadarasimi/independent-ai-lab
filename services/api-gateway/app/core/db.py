"""SQLite storage with tiny versioned migrations.

SQLite keeps local development zero setup. The SQL below is deliberately plain, so moving to PostgreSQL later means
swapping the repository implementation (see app/services/conversations.py), not rewriting the API.
"""
from __future__ import annotations

import sqlite3
from pathlib import Path

MIGRATIONS: list[str] = [
    # version 1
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
        id                  INTEGER PRIMARY KEY AUTOINCREMENT,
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
    # version 2: knowledge base managed from the admin portal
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


def connect(path: str) -> sqlite3.Connection:
    if path != ":memory:":
        Path(path).parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(path, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    migrate(conn)
    return conn


def migrate(conn: sqlite3.Connection) -> None:
    conn.execute("CREATE TABLE IF NOT EXISTS schema_version (version INTEGER NOT NULL)")
    row = conn.execute("SELECT MAX(version) AS v FROM schema_version").fetchone()
    current = row["v"] or 0
    for i, sql in enumerate(MIGRATIONS[current:], start=current + 1):
        conn.executescript(sql)
        conn.execute("INSERT INTO schema_version (version) VALUES (?)", (i,))
        conn.commit()
