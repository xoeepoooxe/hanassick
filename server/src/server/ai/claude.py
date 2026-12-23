"""진짜 AI: Anthropic Claude API.

- 응답 모양은 구조화 출력(structured outputs)으로 강제한다: Claude 가 ClaudeExplain 모양의 JSON 만 내놓는다.
- 사진·글·결과는 어디에도 저장하지 않는다. 로그에도 남기지 않는다.
"""

import re
from typing import Literal

import anthropic
from pydantic import BaseModel

from server.ai.base import AIUnavailable, Explained
from server.ai.prompts import EXPLAIN_SYSTEM, INTENT_SYSTEM
from server.schemas import IntentKind, LetterResult, MessageResult, UnreadableResult

# 정책상 거절됐을 때 서버 쪽에서 다른 모델로 다시 시도하게 한다.
FALLBACK_BETA = "server-side-fallback-2026-07-01"


class ClaudeExplain(BaseModel):
    """Claude 가 채우는 평평한 표. 받은 뒤 우리 결과 모양(letter/message/unreadable)으로 바꾼다."""

    kind: Literal["letter", "message", "unreadable"]
    read_text: str
    title: str | None
    amount: str | None
    due_date: str | None
    summary: str | None
    verdict: Literal["danger", "check"] | None
    reason: str | None
    next_action: str | None


class ClaudeIntent(BaseModel):
    intent: IntentKind | None


class ClaudeAI:
    def __init__(self, model: str, client: anthropic.AsyncAnthropic | None = None) -> None:
        self.model = model
        # 인자 없이 만들면 ANTHROPIC_API_KEY 환경 변수(.env)를 SDK 가 알아서 읽는다.
        self.client = client or anthropic.AsyncAnthropic()

    async def _ask[T: BaseModel](self, system: str, content: list[dict], schema: type[T], effort: str) -> T:
        try:
            response = await self.client.beta.messages.parse(
                model=self.model,
                max_tokens=16000,
                system=system,
                messages=[{"role": "user", "content": content}],
                output_format=schema,
                output_config={"effort": effort},
                betas=[FALLBACK_BETA],
                fallbacks="default",
            )
        except anthropic.APIError as e:
            # 키가 없거나, 요청이 많거나, 네트워크가 끊겼을 때. 종류만 남기고 내용은 남기지 않는다.
            raise AIUnavailable(type(e).__name__) from e

        if response.stop_reason == "refusal" or response.parsed_output is None:
            raise AIUnavailable(f"stop_reason={response.stop_reason}")
        return response.parsed_output

    async def explain_text(self, text: str) -> Explained:
        raw = await self._ask(
            EXPLAIN_SYSTEM,
            [{"type": "text", "text": f"문자를 글로 받았어요.\n<material>\n{text}\n</material>"}],
            ClaudeExplain,
            effort="medium",
        )
        result = to_result(raw, text_input=True)
        return Explained(result, read_text=text)

    async def explain_photo(self, jpeg_base64: str) -> Explained:
        raw = await self._ask(
            EXPLAIN_SYSTEM,
            [
                {"type": "image", "source": {"type": "base64", "media_type": "image/jpeg", "data": jpeg_base64}},
                {"type": "text", "text": "<material>위 사진이 어르신이 보여준 자료예요.</material>"},
            ],
            ClaudeExplain,
            effort="medium",
        )
        return Explained(to_result(raw, text_input=False), read_text=raw.read_text)

    async def classify(self, text: str) -> IntentKind | None:
        raw = await self._ask(
            INTENT_SYSTEM,
            [{"type": "text", "text": f"<said>{text}</said>"}],
            ClaudeIntent,
            effort="low",  # 고르기만 하면 되는 쉬운 일
        )
        return raw.intent


# ── Claude 답 → 우리 결과 모양 ────────────────────────────────────

SAFE_WORDS = re.compile(r"안전(해요|합니다|한\s*(문자|우편물|거)|하니)|믿어도\s*(돼|됩)")
NUMBER_OR_LINK = re.compile(
    r"\d{2,4}-\d{3,4}-\d{4}|\d{4}-\d{4}|https?://|www\.|[a-z0-9-]+\.(com|kr|net|org|xyz|ly|me)\b", re.IGNORECASE
)

CHECK_REASON = "이 글만으로는 누가 보냈는지 알 수 없어요."
CHECK_NEXT = "문자 속 번호나 주소 말고, 원래 알던 공식 번호로 전화해서 물어보세요."


def _clean_reason(text: str | None) -> str:
    if not text or SAFE_WORDS.search(text):
        return CHECK_REASON
    return text


def _clean_next(text: str | None) -> str:
    # 자료 속 번호·주소로 연결하지 않는다 (PLAN.md 2. 안전).
    if not text or SAFE_WORDS.search(text) or NUMBER_OR_LINK.search(text):
        return CHECK_NEXT
    return text


def to_result(raw: ClaudeExplain, *, text_input: bool) -> LetterResult | MessageResult | UnreadableResult:
    """빈 칸이 있거나 말이 위험하면 '확인이 필요해요'로 바꾼다. 위험도를 낮추는 쪽으로는 바꾸지 않는다."""
    kind = raw.kind
    if text_input and kind != "message":
        kind = "message"  # 글은 언제나 문자 결과

    if kind == "unreadable":
        return UnreadableResult()

    if kind == "letter":
        if not raw.title or not raw.summary or SAFE_WORDS.search(raw.summary):
            return MessageResult(verdict="check", reason=CHECK_REASON, next_action=CHECK_NEXT)
        return LetterResult(
            title=raw.title,
            amount=raw.amount or None,
            due_date=raw.due_date or None,
            summary=raw.summary,
            next_action=_clean_next(raw.next_action),
        )

    return MessageResult(
        verdict=raw.verdict or "check",
        reason=_clean_reason(raw.reason),
        next_action=_clean_next(raw.next_action),
    )
