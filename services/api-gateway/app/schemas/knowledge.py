from pydantic import BaseModel, Field


class KnowledgeIn(BaseModel):
    title: str = Field(min_length=1, max_length=160)
    topic: str = Field(default="general", min_length=1, max_length=60)
    content: str = Field(min_length=1, max_length=8000)
    published: bool = False


class KnowledgeUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=160)
    topic: str | None = Field(default=None, min_length=1, max_length=60)
    content: str | None = Field(default=None, min_length=1, max_length=8000)
    published: bool | None = None


class KnowledgeEntry(BaseModel):
    id: str
    title: str
    topic: str
    content: str
    published: bool
    created_at: str
    updated_at: str


class AdminStats(BaseModel):
    conversations: int
    messages: int
    knowledge_total: int
    knowledge_published: int
