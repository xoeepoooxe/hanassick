"""이거 뭐야? — 우편물 사진이나 문자 글을 읽고 결과를 돌려준다. 아무것도 저장하지 않는다."""

from fastapi import APIRouter, Depends, HTTPException

from server.ai.base import AIUnavailable
from server.deps import AIDep, rate_limit
from server.safety import apply_safety_rules
from server.schemas import ExplainInput, ExplainResult, TextInput

router = APIRouter(tags=["explain"])

JPEG_PREFIX = "data:image/jpeg;base64,"


@router.post("/explain", dependencies=[Depends(rate_limit)])
async def explain(body: ExplainInput, ai: AIDep) -> ExplainResult:
    try:
        if isinstance(body, TextInput):
            explained = await ai.explain_text(body.text)
        else:
            explained = await ai.explain_photo(body.jpeg_data_url.removeprefix(JPEG_PREFIX))
    except AIUnavailable:
        # 프론트는 실패하면 "지금은 읽기가 어려워요. 누르지 말고 자녀에게 물어보세요."를 보여준다.
        raise HTTPException(status_code=503, detail="ai_unavailable") from None

    # AI 가 뭐라고 하든 마지막에 규칙 검사로 위험도를 올린다(낮추지는 않는다).
    return apply_safety_rules(explained.result, explained.read_text)
