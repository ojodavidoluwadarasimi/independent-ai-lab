from app.core.config import Settings
from app.core.errors import ApiError
from app.providers.registry import get_provider
from app.schemas.chat import ChatMessage, ChatRequest, ChatResponse
from app.schemas.knowledge import KnowledgeEntry


def run_chat(request: ChatRequest, settings: Settings, knowledge: list[KnowledgeEntry] | None = None) -> ChatResponse:
    if request.messages[-1].role != "user":
        raise ApiError(422, "last_message_must_be_user", "The last message must come from the user.")
    provider = get_provider(settings)
    text = provider.reply(request.messages, request.assistant, knowledge or [])
    return ChatResponse(message=ChatMessage(role="assistant", content=text), provider=provider.info)
