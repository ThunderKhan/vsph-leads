"""Typed optional contextual assistant contracts: scoped explanation, comparison,
draft research through the same preflight; conventional fallback."""
from datetime import datetime
from typing import Annotated, Any, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

Id = Annotated[str, StringConstraints(min_length=1, max_length=80, pattern=r'^[A-Za-z0-9_-]+$')]

Intent = Literal['lookup', 'explain', 'compare', 'draft', 'unsupported']
AssistantStatus = Literal['ok', 'ambiguous', 'provider_unavailable', 'unsupported', 'error']


class TurnRequest(BaseModel):
    model_config = ConfigDict(extra='forbid', strict=True)
    message: str = Field(min_length=1, max_length=2000)
    intent: Intent = 'lookup'
    company_id: Id | None = None
    run_id: Id | None = None
    company_ids: list[Id] = Field(default_factory=list, max_length=25)


class Citation(BaseModel):
    model_config = ConfigDict(extra='forbid', strict=True)
    kind: Literal['company', 'audit', 'opportunity', 'contact', 'run']
    id: Id
    label: str


class DraftSkillInput(BaseModel):
    model_config = ConfigDict(extra='forbid', strict=True)
    skill_id: str
    skill_version: int = 1
    inputs: dict[str, str | int | None] = Field(default_factory=dict, max_length=12)
    note: str | None = None


class TurnResponse(BaseModel):
    model_config = ConfigDict(extra='forbid', strict=True)
    turn_id: Id
    status: AssistantStatus
    facts: list[str]
    inference: list[str]
    unknowns: list[str]
    citations: list[Citation] = Field(default_factory=list)
    draft: DraftSkillInput | None = None
    generated: bool = False


__all__ = [
    'TurnRequest',
    'TurnResponse',
    'Citation',
    'DraftSkillInput',
    'Intent',
    'AssistantStatus',
]
