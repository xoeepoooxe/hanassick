"""AI 와 별개로 위험 신호를 검사한다. (PLAN.md 5-5)

프론트 src/features/explain/lib/safety.ts 를 옮긴 것. 둘이 같은 규칙이어야 한다.
규칙은 위험도를 올리기만 하고, 절대 낮추지 않는다.
"""

import re
from dataclasses import dataclass
from typing import Literal

from server.schemas import LetterResult, MessageResult, UnreadableResult

Signal = Literal["remoteApp", "authCode", "moneyRequest", "familyImpersonation", "link"]
Result = LetterResult | MessageResult | UnreadableResult


@dataclass(frozen=True)
class Rule:
    signal: Signal
    pattern: re.Pattern[str]
    reason: str
    also: re.Pattern[str] | None = None  # 두 조건이 모두 맞아야 할 때


IC = re.IGNORECASE

# 위험한 순서. 화면에는 가장 위험한 이유 하나만 보여준다.
RULES: list[Rule] = [
    Rule(
        "remoteApp",
        re.compile(
            r"원격|팀뷰어|애니데스크|anydesk|teamviewer|퀵서포트|quicksupport|\.apk|(앱|어플)[을를]?\s*(설치|깔|다운)",
            IC,
        ),
        "휴대폰을 대신 움직이는 앱을 깔라고 해요. 깔면 돈이 빠져나갈 수 있어요.",
    ),
    Rule(
        "authCode",
        re.compile(r"인증\s*번호|인증\s*코드|확인\s*코드|otp|보안\s*카드|비밀\s*번호", IC),
        "휴대폰에 온 숫자(인증번호)나 비밀번호를 알려달라고 해요. 누구에게도 알려주면 안 돼요.",
    ),
    Rule(
        "moneyRequest",
        re.compile(r"송금|입금|이체|계좌로|돈\s*(을|좀)?\s*(보내|부쳐|넣어)|대신\s*결제|상품권|기프트\s*카드"),
        "돈을 보내라고 해요.",
    ),
    Rule(
        "familyImpersonation",
        re.compile(r"엄마|아빠|어머니|아버지|아버님|어머님"),
        "가족인 척하면서 급한 일이 생겼다고 해요. 진짜 가족인지 원래 번호로 전화해서 확인하세요.",
        also=re.compile(r"(폰|휴대폰|핸드폰|액정).{0,10}(고장|깨|망가|수리|맡겼)|번호\s*바뀌|급하게|급히"),
    ),
    Rule(
        "link",
        re.compile(r"https?://|www\.|bit\.ly|han\.gl|me2\.do|[a-z0-9-]+\.(com|kr|net|org|ly|me|xyz|top|cc|io)\b", IC),
        "인터넷 주소가 들어 있어요. 누르지 말고, 보낸 곳에 원래 알던 번호로 확인하세요.",
    ),
]

HARD_SIGNALS: set[Signal] = {"remoteApp", "authCode", "moneyRequest", "familyImpersonation"}

DANGER_NEXT_ACTION = "누르지 말고, 답장하지 마세요. 걱정되면 자녀에게 물어보세요."
CHECK_NEXT_ACTION = "문자 속 주소나 번호 말고, 원래 알던 공식 번호로 전화해서 물어보세요."


def find_danger_signals(text: str) -> list[Rule]:
    return [r for r in RULES if r.pattern.search(text) and (r.also is None or r.also.search(text))]


def apply_safety_rules(result: Result, source_text: str) -> Result:
    """AI 결과에 규칙 검사를 덧씌운다.

    - 1~4번 신호가 있으면 무조건 danger.
    - 5번(인터넷 주소)만 있으면 check. 단, AI 가 danger 라고 하면 그대로 둔다.
    - 신호가 없으면 AI 결과를 그대로 둔다. 규칙으로 위험도를 낮추지 않는다.
    """
    signals = find_danger_signals(source_text)
    if not signals:
        return result
    if isinstance(result, MessageResult) and result.verdict == "danger":
        return result

    hard = [s for s in signals if s.signal in HARD_SIGNALS]
    if hard:
        return MessageResult(verdict="danger", reason=hard[0].reason, next_action=DANGER_NEXT_ACTION)

    if isinstance(result, MessageResult) and result.verdict == "check":
        return result
    return MessageResult(verdict="check", reason=signals[0].reason, next_action=CHECK_NEXT_ACTION)
