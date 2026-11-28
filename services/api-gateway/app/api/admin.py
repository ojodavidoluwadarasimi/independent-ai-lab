"""Admin portal API: manage the knowledge base and review stored conversations without redeploying code."""
from fastapi import APIRouter, Depends, Response

from app.api.deps import get_knowledge, get_repo, require_admin
from app.core.errors import ApiError
from app.schemas.conversations import ConversationDetail
from app.schemas.knowledge import AdminStats, KnowledgeEntry, KnowledgeIn, KnowledgeUpdate
from app.services.conversations import SqliteConversationRepository
from app.services.knowledge import KnowledgeRepository

router = APIRouter(prefix="/api/v1/admin", tags=["admin"], dependencies=[Depends(require_admin)])


@router.get("/session")
def check_session() -> dict:
    return {"ok": True}


@router.get("/stats", response_model=AdminStats)
def stats(kb: KnowledgeRepository = Depends(get_knowledge)):
    return kb.stats()


@router.get("/knowledge", response_model=list[KnowledgeEntry])
def list_knowledge(kb: KnowledgeRepository = Depends(get_knowledge)):
    return kb.list()


@router.post("/knowledge", response_model=KnowledgeEntry, status_code=201)
def create_knowledge(body: KnowledgeIn, kb: KnowledgeRepository = Depends(get_knowledge)):
    return kb.create(body)


@router.patch("/knowledge/{entry_id}", response_model=KnowledgeEntry)
def update_knowledge(entry_id: str, body: KnowledgeUpdate, kb: KnowledgeRepository = Depends(get_knowledge)):
    updated = kb.update(entry_id, body)
    if updated is None:
        raise ApiError(404, "knowledge_not_found", "That knowledge entry does not exist.")
    return updated


@router.delete("/knowledge/{entry_id}", status_code=204)
def delete_knowledge(entry_id: str, kb: KnowledgeRepository = Depends(get_knowledge)):
    if not kb.delete(entry_id):
        raise ApiError(404, "knowledge_not_found", "That knowledge entry does not exist.")
    return Response(status_code=204)


@router.get("/conversations")
def all_conversations(repo: SqliteConversationRepository = Depends(get_repo)):
    rows = repo.conn.execute(
        """SELECT c.id, c.title, c.created_at, c.updated_at, substr(c.client_id,1,8) AS visitor,
                  (SELECT COUNT(*) FROM messages m WHERE m.conversation_id = c.id) AS message_count
           FROM conversations c ORDER BY c.updated_at DESC LIMIT 200"""
    ).fetchall()
    return [dict(r) for r in rows]


@router.get("/conversations/{conversation_id}", response_model=ConversationDetail)
def one_conversation(conversation_id: str, repo: SqliteConversationRepository = Depends(get_repo)):
    owner = repo.conn.execute("SELECT client_id FROM conversations WHERE id = ?", (conversation_id,)).fetchone()
    if owner is None:
        raise ApiError(404, "conversation_not_found", "That conversation does not exist.")
    detail = repo.get(owner["client_id"], conversation_id)
    assert detail is not None
    return detail


@router.delete("/conversations/{conversation_id}", status_code=204)
def remove_conversation(conversation_id: str, repo: SqliteConversationRepository = Depends(get_repo)):
    cur = repo.conn.execute("DELETE FROM conversations WHERE id = ?", (conversation_id,))
    repo.conn.commit()
    if cur.rowcount == 0:
        raise ApiError(404, "conversation_not_found", "That conversation does not exist.")
    return Response(status_code=204)
