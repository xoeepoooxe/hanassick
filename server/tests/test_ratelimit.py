import pytest
from fastapi import HTTPException

from server.ratelimit import RateLimiter


class Clock:
    def __init__(self) -> None:
        self.now = 0.0

    def __call__(self) -> float:
        return self.now


def test_blocks_after_limit_and_recovers() -> None:
    clock = Clock()
    limiter = RateLimiter(per_minute=2, clock=clock)
    limiter.check("a")
    limiter.check("a")
    with pytest.raises(HTTPException) as e:
        limiter.check("a")
    assert e.value.status_code == 429
    assert e.value.headers == {"Retry-After": "61"}

    limiter.check("b")  # 다른 사람은 따로 센다

    clock.now = 60
    limiter.check("a")  # 1분이 지나면 다시 된다


def test_endpoint_returns_429(client, limiter) -> None:
    limiter.per_minute = 1
    assert client.post("/intent", json={"text": "a"}).status_code == 200
    r = client.post("/intent", json={"text": "a"})
    assert r.status_code == 429
    assert "retry-after" in r.headers
