"""라우터가 쓰는 부품을 한곳에서 만든다. 테스트에서는 app.dependency_overrides 로 바꿔 끼운다."""

from functools import lru_cache
from typing import Annotated

from fastapi import Depends, Request

from server.ai.base import AI
from server.ai.claude import ClaudeAI
from server.ai.mock import MockAI
from server.config import get_settings
from server.ratelimit import RateLimiter


@lru_cache
def get_ai() -> AI:
    settings = get_settings()
    if settings.resolved_ai_mode() == "claude":
        return ClaudeAI(model=settings.claude_model)
    return MockAI()


AIDep = Annotated[AI, Depends(get_ai)]  # 라우터에서 `ai: AIDep` 로 받는다


@lru_cache
def get_rate_limiter() -> RateLimiter:
    return RateLimiter(get_settings().rate_limit_per_minute)


def rate_limit(request: Request, limiter: Annotated[RateLimiter, Depends(get_rate_limiter)]) -> None:
    """AI 를 부르는 라우터 앞에 붙인다. 너무 자주 부르면 429."""
    limiter(request)
