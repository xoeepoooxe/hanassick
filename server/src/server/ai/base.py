"""AI 가 해야 할 일의 약속(인터페이스). 진짜(Claude)와 가짜(mock)가 같은 모양을 따른다.

프론트의 ExplainService 인터페이스와 같은 생각이다: 라우터는 누가 답하는지 모른다.
"""

from typing import Protocol

from server.schemas import IntentKind, LetterResult, MessageResult, UnreadableResult

Result = LetterResult | MessageResult | UnreadableResult


class AIUnavailable(Exception):
    """AI 에게 답을 못 받았다. 화면은 '지금은 읽기가 어려워요'를 보여준다."""


class Explained:
    """AI 의 답 + AI 가 사진에서 읽은 글(안전 규칙 검사에 쓴다)."""

    def __init__(self, result: Result, read_text: str) -> None:
        self.result = result
        self.read_text = read_text


class AI(Protocol):
    async def explain_text(self, text: str) -> Explained: ...
    async def explain_photo(self, jpeg_base64: str) -> Explained: ...
    async def classify(self, text: str) -> IntentKind | None: ...
