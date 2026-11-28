"""Settings read from environment variables (see .env.example). No secrets are stored in code."""
from __future__ import annotations

import os
from dataclasses import dataclass, field


def _split(value: str) -> list[str]:
    return [v.strip() for v in value.split(",") if v.strip()]


@dataclass(frozen=True)
class Settings:
    env: str = "development"
    cors_origins: list[str] = field(default_factory=list)
    chat_provider: str = "demo"
    inference_url: str = ""
    max_message_chars: int = 4000
    max_messages: int = 40
    admin_token: str = ""
    database_url: str = ""
    llm_api_key: str = ""
    llm_model: str = "claude-haiku-5-5"
    llm_base_url: str = "https://api.anthropic.com"
    database_path: str = "services/api-gateway/data/ail.sqlite3"


def load_settings() -> Settings:
    return Settings(
        env=os.getenv("AIL_ENV", "development"),
        cors_origins=_split(
            os.getenv("AIL_CORS_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173")
        ),
        chat_provider=os.getenv("AIL_CHAT_PROVIDER", "demo").strip().lower(),
        inference_url=os.getenv("AIL_INFERENCE_URL", "").strip(),
        admin_token=os.getenv("AIL_ADMIN_TOKEN", "").strip(),
        database_url=os.getenv("AIL_DATABASE_URL", "").strip(),
        llm_api_key=os.getenv("AIL_LLM_API_KEY", "").strip(),
        llm_model=os.getenv("AIL_LLM_MODEL", "claude-haiku-5-5").strip(),
        llm_base_url=os.getenv("AIL_LLM_BASE_URL", "https://api.anthropic.com").strip().rstrip("/"),
        database_path=os.getenv("AIL_DATABASE_PATH", "services/api-gateway/data/ail.sqlite3"),
    )
