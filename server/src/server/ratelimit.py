"""요청 수 제한. AI 는 부를 때마다 돈이 들어서, 한 사람이 너무 자주 부르지 못하게 막는다.

간단한 '1분 창' 방식: IP 마다 최근 60초 동안의 요청 시각을 기억하고, 개수가 넘으면 429 로 돌려보낸다.
서버 한 대·메모리 안에서만 센다. 서버를 여러 대로 늘리면 Redis 같은 공용 저장소로 옮겨야 한다.
"""

import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request

WINDOW_SECONDS = 60


class RateLimiter:
    def __init__(self, per_minute: int, clock=time.monotonic) -> None:
        self.per_minute = per_minute
        self.clock = clock
        self.hits: dict[str, deque[float]] = defaultdict(deque)

    def check(self, key: str) -> None:
        now = self.clock()
        q = self.hits[key]
        while q and now - q[0] >= WINDOW_SECONDS:
            q.popleft()
        if len(q) >= self.per_minute:
            retry = int(WINDOW_SECONDS - (now - q[0])) + 1
            raise HTTPException(status_code=429, detail="too_many_requests", headers={"Retry-After": str(retry)})
        q.append(now)

    def __call__(self, request: Request) -> None:
        """FastAPI 의존성(Depends)으로 쓴다: 라우터 함수가 실행되기 전에 검사한다."""
        self.check(request.client.host if request.client else "unknown")
