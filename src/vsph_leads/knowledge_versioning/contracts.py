"""Typed knowledge-versioning contracts: versioned service catalog, exclusion,
targeting and qualification rule definitions with operator approval and immutable history."""
from datetime import datetime
from typing import Annotated, Any, Literal

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

Id = Annotated[str, StringConstraints(min_length=1, max_length=80, pattern=r'^[A-Za-z0-9_-]+$')]

KnowledgeKind = Literal['service_catalog', 'exclusion_rules', 'targeting_rules', 'qualification_rules']
ApprovalStatus = Literal['pending', 'approved', 'superseded']

KNOWN_KINDS = frozenset({
    'service_catalog', 'exclusion_rules', 'targeting_rules', 'qualification_rules',
})


class KnowledgeVersionRead(BaseModel):
    model_config = ConfigDict(extra='forbid', strict=True)
    id: Id
    kind: KnowledgeKind
    version: int
    content: dict[str, Any]
    content_schema: str
    digest: str
    approval_status: ApprovalStatus
    operator: Id
    created_at: datetime
    approved_at: datetime | None


class KnowledgePage(BaseModel):
    model_config = ConfigDict(extra='forbid', strict=True)
    items: list[KnowledgeVersionRead]
    total: int
    limit: int
    offset: int


class ProposeKnowledgeRequest(BaseModel):
    model_config = ConfigDict(extra='forbid', strict=True)
    kind: KnowledgeKind
    content: dict[str, Any]
    content_schema: str
    operator: Id


class ApproveKnowledgeRequest(BaseModel):
    model_config = ConfigDict(extra='forbid', strict=True)
    operator: Id
    reason: str | None = None


class EffectPreview(BaseModel):
    model_config = ConfigDict(extra='forbid', strict=True)
    kind: KnowledgeKind
    affected_scope: str
    impact_summary: str
    recompute_required: bool
