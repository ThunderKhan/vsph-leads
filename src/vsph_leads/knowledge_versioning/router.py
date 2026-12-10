"""Versioned knowledge API; local session/CSRF middleware owns auth."""
from fastapi import APIRouter, HTTPException, Query, Request

from .contracts import (ApproveKnowledgeRequest, EffectPreview, KNOWN_KINDS,
                        KnowledgePage, KnowledgeVersionRead,
                        ProposeKnowledgeRequest)

router = APIRouter(prefix='/api/knowledge', tags=['knowledge-versioning'])


def _kind_or_404(kind: str) -> str:
    if kind not in KNOWN_KINDS:
        raise HTTPException(404, 'Unknown knowledge kind.')
    return kind


@router.get('/{kind}', response_model=KnowledgePage)
def list_versions(kind: str, request: Request,
                  limit: int = Query(50, ge=1, le=100),
                  offset: int = Query(0, ge=0, le=10000)):
    _kind_or_404(kind)
    try:
        items, total = request.app.state.knowledge.list_versions(kind, limit, offset)
    except ValueError as exc:
        raise HTTPException(422, str(exc)) from exc
    return KnowledgePage(items=items, total=total, limit=limit, offset=offset)


@router.get('/{kind}/preview', response_model=EffectPreview)
def preview_effect(kind: str, request: Request):
    _kind_or_404(kind)
    return request.app.state.knowledge.preview_effect(kind)


@router.get('/{kind}/{version}', response_model=KnowledgeVersionRead)
def get_version(kind: str, version: int, request: Request):
    _kind_or_404(kind)
    version_read = request.app.state.knowledge.get_version(kind, version)
    if version_read is None:
        raise HTTPException(404, 'Knowledge version not found.')
    return version_read


@router.post('/{kind}', response_model=KnowledgeVersionRead, status_code=201)
def propose_version(kind: str, request: ProposeKnowledgeRequest, req: Request):
    _kind_or_404(kind)
    try:
        return req.app.state.knowledge.propose_version(kind, request)
    except (LookupError, ValueError) as exc:
        raise HTTPException(409, str(exc)) from exc


@router.post('/{kind}/{version}/approve', response_model=KnowledgeVersionRead)
def approve_version(kind: str, version: int, request: ApproveKnowledgeRequest, req: Request):
    _kind_or_404(kind)
    try:
        return req.app.state.knowledge.approve_version(kind, version, request)
    except (LookupError, ValueError) as exc:
        raise HTTPException(409, str(exc)) from exc
