from conftest import FakeAI


def test_unknown_is_null(client) -> None:
    r = client.post("/intent", json={"text": "음 그거 있잖아"})
    assert r.status_code == 200
    assert r.json() == {"intent": None}


def test_ai_answer_is_passed(client, ai: FakeAI) -> None:
    ai.intent = "pension"
    assert client.post("/intent", json={"text": "나라에서 매달 주는 돈"}).json() == {"intent": "pension"}


def test_empty_is_422(client) -> None:
    assert client.post("/intent", json={"text": ""}).status_code == 422


def test_ai_failure_is_503(client, ai: FakeAI) -> None:
    ai.fail = True
    assert client.post("/intent", json={"text": "아무 말"}).status_code == 503
