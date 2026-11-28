from typing import Literal

from pydantic import BaseModel, Field

from app.schemas.chat import ProviderInfo


class StoredMessage(BaseModel):
    id: int
    role: Literal["user", "assistant", "system"]
    content: str
    provider_id: str | None = None
    provider_kind: Literal["demo", "in_house_model", "external_llm"] | None = None
    is_trained_model: bool | None = None
    created_at: str


class ConversationSummary(BaseModel):
    id: str
    title: str
    created_at: str
    updated_at: str
    message_count: int = 0


class ConversationDetail(ConversationSummary):
    messages: list[StoredMessage]


class CreateConversation(BaseModel):
    title: str = Field(default="New conversation", min_length=1, max_length=120)


class SendMessage(BaseModel):
    content: str = Field(min_length=1, max_length=4000)


class SendMessageResponse(BaseModel):
    conversation: ConversationSummary
    user_message: StoredMessage
    assistant_message: StoredMessage
    provider: ProviderInfo
