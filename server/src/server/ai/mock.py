"""키 없이 개발·테스트할 때 쓰는 가짜 AI. 프론트의 mockExplainService 와 같은 답을 준다."""

from server.ai.base import Explained
from server.schemas import IntentKind, LetterResult, MessageResult


class MockAI:
    async def explain_text(self, text: str) -> Explained:
        return Explained(
            MessageResult(
                verdict="check",
                reason="이 글만으로는 누가 보냈는지 알 수 없어요.",
                next_action="문자 속 번호나 주소 말고, 원래 알던 공식 번호로 전화해서 물어보세요.",
            ),
            read_text=text,
        )

    async def explain_photo(self, jpeg_base64: str) -> Explained:
        return Explained(
            LetterResult(
                title="건강보험료 고지서 (예시)",
                amount="38,250원",
                due_date=None,
                summary="이번 달에 낼 건강보험료를 알려주는 종이예요.",
                next_action="은행이나 우체국에서 내거나, 자동이체가 되어 있는지 자녀에게 물어보세요.",
            ),
            read_text="",
        )

    async def classify(self, text: str) -> IntentKind | None:
        return None
