"""테스트 공용 준비물. 진짜 Claude 는 부르지 않는다(돈이 들고, 답이 매번 달라서)."""

import pytest
from fastapi.testclient import TestClient

from server.ai.base import AIUnavailable, Explained
from server.ai.mock import MockAI
from server.deps import get_ai, get_rate_limiter
from server.main import app
from server.ratelimit import RateLimiter
from server.schemas import IntentKind


class FakeAI(MockAI):
    """답을 테스트마다 바꿔 끼울 수 있는 가짜 AI."""

    def __init__(self) -> None:
        self.text_answer: Explained | None = None
        self.photo_answer: Explained | None = None
        self.intent: IntentKind | None = None
        self.fail = False
        self.received: list[str] = []

    async def explain_text(self, text: str) -> Explained:
        self.received.append(text)
        if self.fail:
            raise AIUnavailable("test")
        return self.text_answer or await super().explain_text(text)

    async def explain_photo(self, jpeg_base64: str) -> Explained:
        self.received.append(jpeg_base64)
        if self.fail:
            raise AIUnavailable("test")
        return self.photo_answer or await super().explain_photo(jpeg_base64)

    async def classify(self, text: str) -> IntentKind | None:
        if self.fail:
            raise AIUnavailable("test")
        return self.intent


@pytest.fixture
def ai() -> FakeAI:
    return FakeAI()


@pytest.fixture
def limiter() -> RateLimiter:
    return RateLimiter(per_minute=1000)


@pytest.fixture
def client(ai: FakeAI, limiter: RateLimiter):
    app.dependency_overrides[get_ai] = lambda: ai
    app.dependency_overrides[get_rate_limiter] = lambda: limiter
    with TestClient(app) as c:
        yield c
    app.dependency_overrides.clear()


# 1x1 픽셀 JPEG 비슷한 짧은 base64. 서버는 모양만 검사하고 그림을 열어보지 않는다.
PHOTO = "data:image/jpeg;base64," + "A" * 40
