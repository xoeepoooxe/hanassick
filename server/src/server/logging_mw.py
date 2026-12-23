"""요청 로그. 무엇이 언제 몇 초 걸렸는지만 남기고, 내용(사진·문자·결과)은 절대 남기지 않는다."""

import logging
import time

from fastapi import Request

log = logging.getLogger("hanassik")


async def log_requests(request: Request, call_next):
    start = time.perf_counter()
    response = await call_next(request)
    ms = (time.perf_counter() - start) * 1000
    # 경로와 상태 코드, 걸린 시간만. 쿼리·본문·IP 는 남기지 않는다.
    log.info("%s %s %d %.0fms", request.method, request.url.path, response.status_code, ms)
    return response
