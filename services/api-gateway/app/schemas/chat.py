from typing import Literal

from pydantic import BaseModel, Field


class ChatMessage(BaseModel):
    role: Literal["user", "assistant", "system"]
    content: str = Field(min_length=1, max_length=4000)


class ChatRequest(BaseModel):
    messages: list[ChatMessage] = Field(min_length=1, max_length=40)
    assistant: str = Field(default="david-ai", max_length=40)


class ProviderInfo(BaseModel):
    """Tells the UI exactly what produced the reply, so a demo is never mistaken for a trained model."""

    id: str
    kind: Literal["demo", "in_house_model", "external_llm"]
    is_trained_model: bool
    note: str


class ChatResponse(BaseModel):
    message: ChatMessage
    provider: ProviderInfo
