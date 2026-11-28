from typing import Literal

from pydantic import BaseModel

Status = Literal["planned", "prototype", "available"]


class ModelEntry(BaseModel):
    id: str
    name: str
    status: Status
    description: str
    parameters: str | None = None
    notes: str | None = None


class ExperimentEntry(BaseModel):
    id: str
    title: str
    status: Status
    question: str
    result: str | None = None  # stays None until a real, reproducible result exists


class ListResponse(BaseModel):
    items: list
    note: str | None = None
