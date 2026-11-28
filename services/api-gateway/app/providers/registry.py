from app.core.config import Settings
from app.core.errors import ApiError
from app.providers.base import ChatProvider
from app.providers.demo import DemoProvider
from app.providers.llm import LlmProvider


def get_provider(settings: Settings) -> ChatProvider:
    """Pick the provider named in AIL_CHAT_PROVIDER. Unknown names fail loudly; there is no hidden fallback."""
    if settings.chat_provider == "demo":
        return DemoProvider()
    if settings.chat_provider == "llm":
        return LlmProvider(settings)
    if settings.chat_provider == "in_house":
        raise ApiError(
            501,
            "provider_not_implemented",
            "The in-house inference provider is not implemented yet. See docs/api.md for the adapter contract.",
        )
    raise ApiError(500, "unknown_provider", f"Unknown chat provider '{settings.chat_provider}'.")
