from fastapi import APIRouter, Depends

from app.core.config import Settings, load_settings
from app.schemas.catalog import ExperimentEntry, ModelEntry
from app.schemas.chat import ChatRequest, ChatResponse
from app.services import catalog
from app.api.deps import get_knowledge
from app.services.chat import run_chat
from app.services.knowledge import KnowledgeRepository

router = APIRouter()
_settings = load_settings()


def get_settings() -> Settings:
    return _settings


@router.get("/health", tags=["system"])
def health(settings: Settings = Depends(get_settings)) -> dict:
    return {"status": "ok", "service": "independent-ai-lab-gateway", "env": settings.env, "chat_provider": settings.chat_provider}


@router.get("/api/v1/models", response_model=list[ModelEntry], tags=["catalog"])
def list_models() -> list[ModelEntry]:
    return catalog.MODELS


@router.get("/api/v1/experiments", response_model=list[ExperimentEntry], tags=["catalog"])
def list_experiments() -> list[ExperimentEntry]:
    return catalog.EXPERIMENTS


@router.post("/api/v1/chat", response_model=ChatResponse, tags=["chat"])
def chat(request: ChatRequest, settings: Settings = Depends(get_settings), kb: KnowledgeRepository = Depends(get_knowledge)) -> ChatResponse:
    return run_chat(request, settings, kb.list(published_only=True))
