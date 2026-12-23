"""말하기 — 키워드로 못 알아들은 말을 AI 로 한 번 더 분류한다. 모르면 null."""

from fastapi import APIRouter, Depends, HTTPException

from server.ai.base import AIUnavailable
from server.deps import AIDep, rate_limit
from server.schemas import IntentRequest, IntentResponse

router = APIRouter(tags=["intent"])


@router.post("/intent", dependencies=[Depends(rate_limit)])
async def classify(body: IntentRequest, ai: AIDep) -> IntentResponse:
    try:
        return IntentResponse(intent=await ai.classify(body.text))
    except AIUnavailable:
        raise HTTPException(status_code=503, detail="ai_unavailable") from None
