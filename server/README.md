# 하나씩 API 서버

Python + FastAPI. 우편물·문자를 AI(Claude)로 읽고, 말하기에서 못 알아들은 말을 분류한다.
**아무것도 저장하지 않는다** (데이터베이스 없음, 로그에 내용·IP 없음).

## 처음 한 번

```bash
cd server
uv sync                  # .venv 만들고 패키지 설치 (package.json + npm install 같은 것)
cp .env.example .env     # 비밀 설정. 깃에 올라가지 않는다
```

`.env`의 `ANTHROPIC_API_KEY`에 Claude API 키를 넣으면 진짜 AI로, 비워 두면 예시 답(mock)으로 동작한다.
키는 https://platform.claude.com 에서 만든다. `/health`의 `"ai"` 값으로 어느 쪽인지 볼 수 있다.

## 실행

```bash
uv run fastapi dev src/server/main.py   # http://localhost:8000, /docs 에서 직접 눌러보기
uv run pytest -q                        # 테스트 (진짜 AI는 부르지 않는다)
uv run ruff check . && uv run ruff format .   # 검사·정리 (eslint + prettier 같은 것)
```

## API

| 주소 | 하는 일 | 실패 |
|---|---|---|
| `GET /health` | 살아 있는지, AI가 진짜(claude)인지 가짜(mock)인지 | |
| `POST /explain` | `{kind:"text", text}` 또는 `{kind:"photo", jpegDataUrl}` → letter / message / unreadable | 422 모양 틀림, 429 너무 자주, 503 AI 실패 |
| `POST /intent` | `{text}` → `{intent: "pension" … \| null}` | 422, 429, 503 |

응답 모양을 바꾸면 루트에서 `npm run api:types`로 프론트 타입을 다시 만든다.

## 구조

```text
src/server/
  main.py          입구: 앱 만들기, CORS, 로그 미들웨어, 라우터 붙이기
  config.py        설정 (.env → Settings)
  deps.py          라우터가 쓰는 부품 만들기 (AI, 요청 제한). 테스트에서 바꿔 끼운다
  schemas.py       요청·응답 모양 (Pydantic = 파이썬판 zod). 프론트 types와 같게
  safety.py        위험 신호 규칙 (프론트 safety.ts와 같은 규칙)
  ratelimit.py     1분에 N번 제한 (메모리, 서버 한 대 기준)
  logging_mw.py    요청 로그 (경로·상태·시간만)
  routers/         주소별 함수 (explain, intent)
  ai/
    base.py        AI 약속(인터페이스)과 실패 예외
    claude.py      진짜 AI. 구조화 출력으로 답 모양 강제, 답을 한 번 더 거름
    prompts.py     Claude에게 주는 지시문
    mock.py        가짜 AI
  export_openapi.py  API 설명서(openapi.json) 뽑기
tests/             pytest
```

**흐름 (`POST /explain`)**: 요청 모양 검사(Pydantic) → 요청 제한 → AI에 묻기 → AI 답 거르기("안전해요"·번호·주소 제거) → 위험 신호 규칙으로 위험도 올리기 → 응답.

## 배포 (아직 안 함)

서버 한 대짜리 Python 앱이면 된다 (Render, Railway, Fly.io, Cloud Run 등).

1. 시작 명령: `uv run fastapi run src/server/main.py --port $PORT`
2. 환경 변수: `ANTHROPIC_API_KEY`, `AI_MODE=claude`, `CORS_ORIGINS=["https://앱-주소"]`
3. 프론트 빌드 환경 변수: `NEXT_PUBLIC_API_URL=https://서버-주소` (빌드할 때 값이 박힌다)
4. 서버를 여러 대로 늘리면 요청 제한을 Redis 같은 공용 저장소로 옮긴다.
