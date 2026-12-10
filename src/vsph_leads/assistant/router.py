"""Optional contextual assistant API; local session/CSRF middleware owns auth."""
from fastapi import APIRouter, HTTPException, Request

from .contracts import TurnRequest, TurnResponse
from .service import AssistantService

router = APIRouter(prefix='/api/assistant', tags=['assistant'])


@router.post('/turn', response_model=TurnResponse)
def turn(request: TurnRequest, req: Request):
    try:
        return req.app.state.assistant.turn(request)
    except Exception as exc:
        raise HTTPException(503, 'Assistant unavailable; retry later.') from exc
