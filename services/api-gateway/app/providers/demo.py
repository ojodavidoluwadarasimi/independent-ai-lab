"""Local demo provider.

This is NOT a trained model and not a language model of any kind. It looks for the published knowledge base entry that
shares the most words with the question and returns that entry's text. It never calls an external AI service.
"""
from __future__ import annotations

from app.schemas.chat import ChatMessage, ProviderInfo
from app.schemas.knowledge import KnowledgeEntry
from app.services.knowledge import best_match

GREETING = "Hello. I am David AI in demo mode. Ask me about the topics in the knowledge base."
NO_MODEL = "No model has been trained yet. This reply comes from a keyword demo, not from the lab's own model."
EMPTY_KB = "The knowledge base is empty, so I have nothing approved to answer from yet. The admin can add entries in the admin portal."
NO_MATCH = "I could not find that in the approved knowledge base. In demo mode I can only match words, so try different wording."


class DemoProvider:
    info = ProviderInfo(
        id="demo-knowledge-v1",
        kind="demo",
        is_trained_model=False,
        note="Keyword retrieval over the published knowledge base. Not output from a trained model.",
    )

    def reply(self, messages: list[ChatMessage], assistant: str, knowledge: list[KnowledgeEntry]) -> str:
        last = next((m.content for m in reversed(messages) if m.role == "user"), "")
        words = set(last.lower().replace("?", " ").replace(",", " ").replace(".", " ").split())
        if words & {"hello", "hi", "hey"} and len(words) <= 3:
            return GREETING
        if {"model", "trained", "llm"} & words and not knowledge:
            return NO_MODEL
        if not knowledge:
            return EMPTY_KB
        entry, score = best_match(last, knowledge)
        if entry is None or score == 0:
            return NO_MATCH
        return f"{entry.content}\n\nSource: {entry.title}"
