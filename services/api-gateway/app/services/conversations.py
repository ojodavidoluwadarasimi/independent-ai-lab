"""Conversation storage. ConversationRepository is the seam where a PostgreSQL version can replace SQLite."""
from __future__ import annotations

import sqlite3
import uuid
from datetime import datetime, timezone

from app.schemas.chat import ProviderInfo
from app.schemas.conversations import ConversationDetail, ConversationSummary, StoredMessage


def _now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="milliseconds")


def _title_from(text: str) -> str:
    t = " ".join(text.split())
    return (t[:37] + "…") if len(t) > 38 else (t or "New conversation")


class SqliteConversationRepository:
    def __init__(self, conn: sqlite3.Connection) -> None:
        self.conn = conn

    # -- conversations -------------------------------------------------------------------------------
    def create(self, client_id: str, title: str) -> ConversationSummary:
        cid, now = uuid.uuid4().hex, _now()
        self.conn.execute(
            "INSERT INTO conversations (id, client_id, title, created_at, updated_at) VALUES (?,?,?,?,?)",
            (cid, client_id, title, now, now),
        )
        self.conn.commit()
        return ConversationSummary(id=cid, title=title, created_at=now, updated_at=now, message_count=0)

    def list(self, client_id: str) -> list[ConversationSummary]:
        rows = self.conn.execute(
            """SELECT c.id, c.title, c.created_at, c.updated_at,
                      (SELECT COUNT(*) FROM messages m WHERE m.conversation_id = c.id) AS message_count
               FROM conversations c WHERE c.client_id = ? ORDER BY c.updated_at DESC""",
            (client_id,),
        ).fetchall()
        return [ConversationSummary(**dict(r)) for r in rows]

    def get(self, client_id: str, conversation_id: str) -> ConversationDetail | None:
        row = self.conn.execute(
            "SELECT id, title, created_at, updated_at FROM conversations WHERE id = ? AND client_id = ?",
            (conversation_id, client_id),
        ).fetchone()
        if row is None:
            return None
        msgs = self.conn.execute(
            """SELECT id, role, content, provider_id, provider_kind, is_trained_model, created_at
               FROM messages WHERE conversation_id = ? ORDER BY id""",
            (conversation_id,),
        ).fetchall()
        messages = [self._message(r) for r in msgs]
        return ConversationDetail(**dict(row), message_count=len(messages), messages=messages)

    def delete(self, client_id: str, conversation_id: str) -> bool:
        cur = self.conn.execute("DELETE FROM conversations WHERE id = ? AND client_id = ?", (conversation_id, client_id))
        self.conn.commit()
        return cur.rowcount > 0

    def clear(self, client_id: str, conversation_id: str) -> bool:
        if self.get(client_id, conversation_id) is None:
            return False
        self.conn.execute("DELETE FROM messages WHERE conversation_id = ?", (conversation_id,))
        self.conn.execute("UPDATE conversations SET title = 'New conversation', updated_at = ? WHERE id = ?", (_now(), conversation_id))
        self.conn.commit()
        return True

    # -- messages ------------------------------------------------------------------------------------
    def add_message(self, conversation_id: str, role: str, content: str, provider: ProviderInfo | None = None) -> StoredMessage:
        now = _now()
        cur = self.conn.execute(
            """INSERT INTO messages (conversation_id, role, content, provider_id, provider_kind, is_trained_model, created_at)
               VALUES (?,?,?,?,?,?,?)""",
            (conversation_id, role, content, provider.id if provider else None, provider.kind if provider else None,
             int(provider.is_trained_model) if provider else None, now),
        )
        self.conn.execute("UPDATE conversations SET updated_at = ? WHERE id = ?", (now, conversation_id))
        self.conn.commit()
        row = self.conn.execute("SELECT * FROM messages WHERE id = ?", (cur.lastrowid,)).fetchone()
        return self._message(row)

    def title_if_new(self, conversation_id: str, first_user_text: str) -> None:
        self.conn.execute(
            "UPDATE conversations SET title = ? WHERE id = ? AND title = 'New conversation'",
            (_title_from(first_user_text), conversation_id),
        )
        self.conn.commit()

    def summary(self, client_id: str, conversation_id: str) -> ConversationSummary:
        d = self.get(client_id, conversation_id)
        assert d is not None
        return ConversationSummary(**d.model_dump(exclude={"messages"}))

    @staticmethod
    def _message(r: sqlite3.Row) -> StoredMessage:
        d = dict(r)
        d.pop("conversation_id", None)
        if d.get("is_trained_model") is not None:
            d["is_trained_model"] = bool(d["is_trained_model"])
        return StoredMessage(**d)
