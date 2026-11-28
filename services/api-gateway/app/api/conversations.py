"""Stored conversations. Each browser sends an anonymous X-Client-Id so visitors only see their own list.

This separates visitors; it is NOT authentication. Real accounts are a documented future step (docs/api.md).
"""
from __future__ import annotations

import re
from fastapi import APIRouter, Depends, Header, Response

from app.api.deps import get_knowledge, get_repo
from app.api.routes import get_settings
from app.core.config import Settings
from app.core.errors import ApiError
from app.schemas.chat import ChatMessage, ChatRequest
from app.schemas.conversations import (
    ConversationDetail, ConversationSummary, CreateConversation, SendMessage, SendMessageResponse,
)
from app.services.chat import run_chat
from app.services.conversations import SqliteConversationRepository
from app.services.knowledge import KnowledgeRepository

router = APIRouter(prefix="/api/v1/conversations", tags=["conversations"])
CLIENT_ID = re.compile(r"^[A-Za-z0-9_-]{16,64}$")
HISTORY_LIMIT = 40


def client_id(x_client_id: str | None = Header(default=None)) -> str:
    if not x_client_id or not CLIENT_ID.match(x_client_id):
        raise ApiError(400, "missing_client_id", "Send an X-Client-Id header (16 to 64 letters, digits, - or _).")
    return x_client_id


def _need(detail: ConversationDetail | None) -> ConversationDetail:
    if detail is None:
        raise ApiError(404, "conversation_not_found", "That conversation does not exist.")
    return detail


@router.get("", response_model=list[ConversationSummary])
def list_conversations(cid: str = Depends(client_id), repo: SqliteConversationRepository = Depends(get_repo)):
    return repo.list(cid)


@router.post("", response_model=ConversationSummary, status_code=201)
def create_conversation(body: CreateConversation, cid: str = Depends(client_id), repo: SqliteConversationRepository = Depends(get_repo)):
    return repo.create(cid, body.title)


@router.get("/{conversation_id}", response_model=ConversationDetail)
def get_conversation(conversation_id: str, cid: str = Depends(client_id), repo: SqliteConversationRepository = Depends(get_repo)):
    return _need(repo.get(cid, conversation_id))


@router.delete("/{conversation_id}", status_code=204)
def delete_conversation(conversation_id: str, cid: str = Depends(client_id), repo: SqliteConversationRepository = Depends(get_repo)):
    if not repo.delete(cid, conversation_id):
        raise ApiError(404, "conversation_not_found", "That conversation does not exist.")
    return Response(status_code=204)


@router.delete("/{conversation_id}/messages", status_code=204)
def clear_conversation(conversation_id: str, cid: str = Depends(client_id), repo: SqliteConversationRepository = Depends(get_repo)):
    if not repo.clear(cid, conversation_id):
        raise ApiError(404, "conversation_not_found", "That conversation does not exist.")
    return Response(status_code=204)


@router.post("/{conversation_id}/messages", response_model=SendMessageResponse)
def send_message(
    conversation_id: str, body: SendMessage, cid: str = Depends(client_id),
    repo: SqliteConversationRepository = Depends(get_repo), settings: Settings = Depends(get_settings),
    kb: KnowledgeRepository = Depends(get_knowledge),
):
    convo = _need(repo.get(cid, conversation_id))
    history = [ChatMessage(role=m.role, content=m.content) for m in convo.messages][-(HISTORY_LIMIT - 1):]
    request = ChatRequest(messages=[*history, ChatMessage(role="user", content=body.content)])
    # Ask the provider first: if it fails (for example not implemented), nothing half finished is stored.
    result = run_chat(request, settings, kb.list(published_only=True))
    user_msg = repo.add_message(conversation_id, "user", body.content)
    repo.title_if_new(conversation_id, body.content)
    assistant_msg = repo.add_message(conversation_id, "assistant", result.message.content, result.provider)
    return SendMessageResponse(
        conversation=repo.summary(cid, conversation_id), user_message=user_msg,
        assistant_message=assistant_msg, provider=result.provider,
    )
