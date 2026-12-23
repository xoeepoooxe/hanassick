import logging

from conftest import PHOTO, FakeAI

from server.ai.base import Explained
from server.schemas import LetterResult, MessageResult


def test_text_returns_camel_case_message(client) -> None:
    r = client.post("/explain", json={"kind": "text", "text": "택배가 반송됐어요"})
    assert r.status_code == 200
    body = r.json()
    assert body["kind"] == "message" and body["verdict"] == "check"
    assert "nextAction" in body and "next_action" not in body


def test_safety_rules_raise_ai_answer(client) -> None:
    r = client.post("/explain", json={"kind": "text", "text": "인증번호 6자리 보내주세요"})
    assert r.json()["verdict"] == "danger"


def test_photo_returns_letter(client, ai: FakeAI) -> None:
    r = client.post("/explain", json={"kind": "photo", "jpegDataUrl": PHOTO})
    assert r.status_code == 200
    assert r.json()["kind"] == "letter"
    assert ai.received == ["A" * 40]  # 앞의 data:image/jpeg;base64, 는 떼고 AI 에 넘긴다


def test_photo_text_is_checked_by_rules(client, ai: FakeAI) -> None:
    """사진 속 글에 위험 신호가 있으면 AI 가 고지서라고 해도 danger."""
    ai.photo_answer = Explained(
        LetterResult(title="미납 안내", amount="5만원", due_date=None, summary="s", next_action="n"),
        read_text="미납 요금을 아래 계좌로 입금하세요",
    )
    body = client.post("/explain", json={"kind": "photo", "jpegDataUrl": PHOTO}).json()
    assert body["kind"] == "message" and body["verdict"] == "danger"


def test_ai_danger_is_kept(client, ai: FakeAI) -> None:
    ai.text_answer = Explained(MessageResult(verdict="danger", reason="r", next_action="n"), read_text="안녕")
    assert client.post("/explain", json={"kind": "text", "text": "안녕"}).json()["verdict"] == "danger"


def test_ai_failure_is_503(client, ai: FakeAI) -> None:
    ai.fail = True
    r = client.post("/explain", json={"kind": "text", "text": "안녕"})
    assert r.status_code == 503
    assert r.json() == {"detail": "ai_unavailable"}


def test_bad_input_is_422(client) -> None:
    assert client.post("/explain", json={"kind": "text", "text": ""}).status_code == 422
    assert client.post("/explain", json={"kind": "text", "text": "가" * 2001}).status_code == 422
    assert client.post("/explain", json={"kind": "video", "text": "x"}).status_code == 422
    png = "data:image/png;base64," + "A" * 40
    assert client.post("/explain", json={"kind": "photo", "jpegDataUrl": png}).status_code == 422


def test_logs_have_no_content(client, caplog) -> None:
    secret = "할머니 계좌번호 123-456"
    with caplog.at_level(logging.INFO, logger="hanassik"):
        client.post("/explain", json={"kind": "text", "text": secret})
    assert "POST /explain 200" in caplog.text
    assert secret not in caplog.text and "계좌" not in caplog.text
