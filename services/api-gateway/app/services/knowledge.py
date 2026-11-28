"""Knowledge base storage and a simple keyword retrieval used by the demo provider.

Retrieval is plain word overlap. It is not semantic search and not a language model.
"""
from __future__ import annotations

import re
import sqlite3
import uuid

from app.schemas.knowledge import AdminStats, KnowledgeEntry, KnowledgeIn, KnowledgeUpdate
from app.services.conversations import _now

STOP = {"the", "a", "an", "and", "or", "of", "to", "in", "on", "is", "are", "do", "does", "you", "your", "i", "me", "my", "what", "how", "can", "about", "for", "with", "it", "this", "that", "tell"}
WORD = re.compile(r"[a-z0-9]+")


def tokens(text: str) -> set[str]:
    return {w for w in WORD.findall(text.lower()) if w not in STOP and len(w) > 1}


def best_match(question: str, entries: list[KnowledgeEntry]) -> tuple[KnowledgeEntry | None, int]:
    q = tokens(question)
    best, score = None, 0
    for e in entries:
        s = 2 * len(q & tokens(e.title + " " + e.topic)) + len(q & tokens(e.content))
        if s > score:
            best, score = e, s
    return best, score


def ranked_matches(question: str, entries: list[KnowledgeEntry], limit: int = 2) -> list[tuple[KnowledgeEntry, int]]:
    """Entries ordered by word overlap, best first. Only entries that share at least one word are returned."""
    q = tokens(question)
    scored = [(e, 2 * len(q & tokens(e.title + " " + e.topic)) + len(q & tokens(e.content))) for e in entries]
    return sorted([x for x in scored if x[1] > 0], key=lambda x: -x[1])[:limit]


class KnowledgeRepository:
    def __init__(self, conn: sqlite3.Connection) -> None:
        self.conn = conn

    def _row(self, r: sqlite3.Row) -> KnowledgeEntry:
        d = dict(r)
        d["published"] = bool(d["published"])
        return KnowledgeEntry(**d)

    def list(self, published_only: bool = False) -> list[KnowledgeEntry]:
        sql = "SELECT * FROM knowledge_entries" + (" WHERE published = 1" if published_only else "") + " ORDER BY updated_at DESC"
        return [self._row(r) for r in self.conn.execute(sql).fetchall()]

    def get(self, entry_id: str) -> KnowledgeEntry | None:
        r = self.conn.execute("SELECT * FROM knowledge_entries WHERE id = ?", (entry_id,)).fetchone()
        return self._row(r) if r else None

    def create(self, data: KnowledgeIn) -> KnowledgeEntry:
        eid, now = uuid.uuid4().hex, _now()
        self.conn.execute(
            "INSERT INTO knowledge_entries (id, title, topic, content, published, created_at, updated_at) VALUES (?,?,?,?,?,?,?)",
            (eid, data.title.strip(), data.topic.strip(), data.content.strip(), int(data.published), now, now),
        )
        self.conn.commit()
        return self.get(eid)  # type: ignore[return-value]

    def update(self, entry_id: str, data: KnowledgeUpdate) -> KnowledgeEntry | None:
        cur = self.get(entry_id)
        if cur is None:
            return None
        title = (data.title if data.title is not None else cur.title).strip()
        topic = (data.topic if data.topic is not None else cur.topic).strip()
        content = (data.content if data.content is not None else cur.content).strip()
        published = cur.published if data.published is None else data.published
        self.conn.execute(
            "UPDATE knowledge_entries SET title=?, topic=?, content=?, published=?, updated_at=? WHERE id=?",
            (title, topic, content, int(published), _now(), entry_id),
        )
        self.conn.commit()
        return self.get(entry_id)

    def delete(self, entry_id: str) -> bool:
        cur = self.conn.execute("DELETE FROM knowledge_entries WHERE id = ?", (entry_id,))
        self.conn.commit()
        return cur.rowcount > 0

    def stats(self) -> AdminStats:
        one = lambda sql: self.conn.execute(sql).fetchone()[0]  # noqa: E731
        return AdminStats(
            conversations=one("SELECT COUNT(*) FROM conversations"),
            messages=one("SELECT COUNT(*) FROM messages"),
            knowledge_total=one("SELECT COUNT(*) FROM knowledge_entries"),
            knowledge_published=one("SELECT COUNT(*) FROM knowledge_entries WHERE published = 1"),
        )
