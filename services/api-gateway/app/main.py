"""Independent AI Lab API gateway. Run: python -m uvicorn app.main:app --app-dir services/api-gateway"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.admin import router as admin_router
from app.api.conversations import router as conversations_router
from app.api.routes import get_settings, router
from app.core.errors import install_error_handlers


def create_app() -> FastAPI:
    settings = get_settings()
    app = FastAPI(
        title="Independent AI Lab API",
        version="0.1.0",
        description="Gateway for the web apps. Chat currently uses a clearly labelled demo provider.",
    )
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_methods=["GET", "POST", "PATCH", "DELETE"],
        allow_headers=["Content-Type", "X-Client-Id", "Authorization"],
    )
    install_error_handlers(app)
    app.include_router(router)
    app.include_router(conversations_router)
    app.include_router(admin_router)
    return app


app = create_app()
