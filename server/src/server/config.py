"""설정값. 코드에 비밀(키)을 적지 않고 환경 변수나 .env 파일에서 읽는다.

프론트의 process.env / .env.local 과 같은 역할이다.
"""

from functools import lru_cache
from typing import Literal

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # "claude": 진짜 AI에 묻는다. "mock": 정해진 예시 답을 준다(키 없이 개발·테스트할 때).
    # 비워 두면 Claude 자격 증명이 있는지 보고 정한다.
    ai_mode: Literal["claude", "mock"] | None = None

    # Anthropic SDK가 직접 읽는 값이라 여기서는 "있는지"만 본다.
    anthropic_api_key: str | None = None

    claude_model: str = "claude-opus-5-5"

    # 프론트 주소. 브라우저는 다른 주소의 서버를 부르려면 서버의 허락(CORS)이 필요하다.
    cors_origins: list[str] = ["http://localhost:3000"]

    # 한 사람(IP)이 1분에 부를 수 있는 AI 요청 수. AI는 부를 때마다 돈이 든다.
    rate_limit_per_minute: int = 10

    def resolved_ai_mode(self) -> Literal["claude", "mock"]:
        if self.ai_mode:
            return self.ai_mode
        return "claude" if self.anthropic_api_key else "mock"


@lru_cache
def get_settings() -> Settings:
    return Settings()
