"""Claude 연결부. 진짜 API 대신 가짜 client 를 넣어, 무엇을 보내고 답을 어떻게 바꾸는지만 본다."""

import asyncio
from types import SimpleNamespace

import anthropic
import httpx2 as httpx
import pytest

from server.ai.base import AIUnavailable
from server.ai.claude import CHECK_NEXT, CHECK_REASON, ClaudeAI, ClaudeExplain, to_result
from server.schemas import LetterResult, MessageResult, UnreadableResult


def raw(**kw) -> ClaudeExplain:
    base = dict(
        kind="message",
        read_text="",
        title=None,
        amount=None,
        due_date=None,
        summary=None,
        verdict="check",
        reason="이유",
        next_action="할 일",
    )
    return ClaudeExplain(**(base | kw))


class FakeMessages:
    def __init__(self, response=None, error: Exception | None = None) -> None:
        self.response = response
        self.error = error
        self.calls: list[dict] = []

    async def parse(self, **kwargs):
        self.calls.append(kwargs)
        if self.error:
            raise self.error
        return self.response


def fake_client(messages: FakeMessages):
    return SimpleNamespace(beta=SimpleNamespace(messages=messages))


def run(coro):
    return asyncio.run(coro)


def test_sends_expected_request() -> None:
    msgs = FakeMessages(SimpleNamespace(stop_reason="end_turn", parsed_output=raw(verdict="danger")))
    ai = ClaudeAI("claude-opus-5-5", client=fake_client(msgs))
    explained = run(ai.explain_text("엄마 급해"))

    call = msgs.calls[0]
    assert call["model"] == "claude-opus-5-5"
    assert call["output_format"] is ClaudeExplain
    assert call["fallbacks"] == "default"
    assert "<material>\n엄마 급해\n</material>" in call["messages"][0]["content"][0]["text"]
    assert explained.result.verdict == "danger"
    assert explained.read_text == "엄마 급해"  # 글은 받은 그대로 규칙 검사


def test_photo_sends_image_and_uses_read_text() -> None:
    msgs = FakeMessages(SimpleNamespace(stop_reason="end_turn", parsed_output=raw(kind="unreadable", read_text="흐림")))
    ai = ClaudeAI("m", client=fake_client(msgs))
    explained = run(ai.explain_photo("QUJD"))
    image = msgs.calls[0]["messages"][0]["content"][0]
    assert image["source"] == {"type": "base64", "media_type": "image/jpeg", "data": "QUJD"}
    assert isinstance(explained.result, UnreadableResult)
    assert explained.read_text == "흐림"


def test_refusal_is_unavailable() -> None:
    msgs = FakeMessages(SimpleNamespace(stop_reason="refusal", parsed_output=None))
    with pytest.raises(AIUnavailable):
        run(ClaudeAI("m", client=fake_client(msgs)).classify("x"))


def test_api_error_is_unavailable() -> None:
    req = httpx.Request("POST", "https://api.anthropic.com/v1/messages")
    err = anthropic.APIConnectionError(request=req)
    with pytest.raises(AIUnavailable):
        run(ClaudeAI("m", client=fake_client(FakeMessages(error=err))).explain_text("x"))


# ── to_result: Claude 답을 믿지 않고 한 번 더 거른다 ───────────────


def test_never_says_safe() -> None:
    r = to_result(raw(reason="안전한 문자예요.", next_action="믿어도 돼요."), text_input=True)
    assert r == MessageResult(verdict="check", reason=CHECK_REASON, next_action=CHECK_NEXT)


def test_does_not_copy_numbers_or_links() -> None:
    for bad in ("1588-1234로 전화하세요", "02-123-4567로 연락하세요", "www.nhis.kr 에 들어가세요"):
        assert to_result(raw(next_action=bad), text_input=True).next_action == CHECK_NEXT


def test_text_input_is_always_message() -> None:
    r = to_result(raw(kind="letter", title="t", summary="s"), text_input=True)
    assert isinstance(r, MessageResult)


def test_missing_verdict_is_check() -> None:
    assert to_result(raw(verdict=None), text_input=True).verdict == "check"


def test_letter() -> None:
    r = to_result(
        raw(
            kind="letter",
            title="건강보험료 고지서",
            amount="",
            due_date="1월 10일",
            summary="보험료 안내",
            next_action="은행에서 내세요",
        ),
        text_input=False,
    )
    assert r == LetterResult(
        title="건강보험료 고지서",
        amount=None,
        due_date="1월 10일",
        summary="보험료 안내",
        next_action="은행에서 내세요",
    )


def test_letter_without_title_is_check() -> None:
    r = to_result(raw(kind="letter", title=None, summary="s"), text_input=False)
    assert isinstance(r, MessageResult) and r.verdict == "check"
