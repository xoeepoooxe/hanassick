"""요청·응답의 모양. 프론트 src/features/explain/types 의 zod 스키마와 똑같이 맞춘다.

파이썬 이름은 snake_case(next_action), JSON 으로 나갈 때는 camelCase(nextAction).
"""

from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel


class CamelModel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


# ── 요청: 이거 뭐야? ─────────────────────────────────────────────

MAX_TEXT = 2000
# 사진은 프론트가 긴 변 1600px JPEG 로 줄여 보낸다. 넉넉히 잡아도 이 크기를 넘지 않는다.
MAX_PHOTO_DATA_URL = 4_000_000


class TextInput(CamelModel):
    kind: Literal["text"]
    text: str = Field(min_length=1, max_length=MAX_TEXT)


class PhotoInput(CamelModel):
    kind: Literal["photo"]
    jpeg_data_url: str = Field(
        min_length=30,
        max_length=MAX_PHOTO_DATA_URL,
        pattern=r"^data:image/jpeg;base64,[A-Za-z0-9+/=]+$",
    )


# kind 값을 보고 둘 중 어느 모양인지 고른다 (zod 의 discriminatedUnion 과 같다).
ExplainInput = Annotated[TextInput | PhotoInput, Field(discriminator="kind")]


# ── 응답: 이거 뭐야? ─────────────────────────────────────────────


class LetterResult(CamelModel):
    kind: Literal["letter"] = "letter"
    title: str
    amount: str | None
    due_date: str | None
    summary: str
    next_action: str


class MessageResult(CamelModel):
    kind: Literal["message"] = "message"
    verdict: Literal["danger", "check"]  # "안전해요"는 아예 고를 수 없다
    reason: str
    next_action: str


class UnreadableResult(CamelModel):
    kind: Literal["unreadable"] = "unreadable"


ExplainResult = Annotated[LetterResult | MessageResult | UnreadableResult, Field(discriminator="kind")]


# ── 말하기: 키워드로 못 알아들은 말 분류 ───────────────────────────

# 프론트 src/features/intent/types 의 Intent 와 같은 이름 (topic 3개는 펼쳐서)
IntentKind = Literal[
    "medical",
    "emergency",
    "scamCall",
    "repeat",
    "medicine",
    "checkin",
    "magnifier",
    "schedule",
    "explain",
    "pension",
    "health",
    "tax",
    "child",
    "proxyCall",
]


class IntentRequest(CamelModel):
    text: str = Field(min_length=1, max_length=300)


class IntentResponse(CamelModel):
    # 모르면 None. 억지로 맞히지 않는다.
    intent: IntentKind | None
