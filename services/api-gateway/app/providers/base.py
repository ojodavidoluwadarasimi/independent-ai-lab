"""Provider contract. A real in-house inference server plugs in by implementing ChatProvider."""
from __future__ import annotations

from typing import Protocol

from app.schemas.chat import ChatMessage, ProviderInfo
from app.schemas.knowledge import KnowledgeEntry


class ChatProvider(Protocol):
    info: ProviderInfo

    def reply(self, messages: list[ChatMessage], assistant: str, knowledge: list[KnowledgeEntry]) -> str:
        """Return the assistant text. `knowledge` holds only entries the admin has published."""
        ...
