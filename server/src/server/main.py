"""하나씩 API 서버의 입구. 부품(라우터, 미들웨어)을 조립만 한다."""

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from server.config import get_settings
from server.logging_mw import log_requests
from server.routers import explain, intent

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(message)s")
# uvicorn 기본 접속 로그는 IP 와 주소 뒤 ?내용까지 남긴다. 우리 로그(log_requests)만 쓴다.
logging.getLogger("uvicorn.access").disabled = True

settings = get_settings()

app = FastAPI(title="하나씩 API")

# 브라우저가 다른 주소(localhost:3000)에서 이 서버를 부를 수 있게 허락한다.
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)
app.middleware("http")(log_requests)

app.include_router(explain.router)
app.include_router(intent.router)


@app.get("/health")
def health() -> dict[str, str]:
    # AI 가 진짜인지 가짜인지도 알려준다. 프론트가 '체험판' 안내를 띄울지 정할 때 쓴다.
    return {"status": "ok", "ai": settings.resolved_ai_mode()}
