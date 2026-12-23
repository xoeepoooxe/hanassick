import type { ExplainResult, MessageResult } from '@/features/explain/types';

/**
 * AI와 별개로 위험 신호를 검사한다. (PLAN.md 8. AI 우편물·문자 읽기)
 * 규칙은 위험도를 올리기만 하고, 절대 낮추지 않는다.
 */
export type DangerSignal = 'remoteApp' | 'authCode' | 'link' | 'moneyRequest' | 'familyImpersonation';

/** 위험한 순서. 화면에는 가장 위험한 이유 하나만 보여준다(이유는 한두 문장). */
const RULES: { signal: DangerSignal; test: (t: string) => boolean; reason: string }[] = [
  {
    signal: 'remoteApp',
    test: (t) => /원격|팀뷰어|애니데스크|anydesk|teamviewer|퀵서포트|quicksupport|\.apk|(앱|어플)[을를]?\s*(설치|깔|다운)/i.test(t),
    reason: '휴대폰을 대신 움직이는 앱을 깔라고 해요. 깔면 돈이 빠져나갈 수 있어요.',
  },
  {
    signal: 'authCode',
    test: (t) => /인증\s*번호|인증\s*코드|확인\s*코드|otp|보안\s*카드|비밀\s*번호/i.test(t),
    reason: '휴대폰에 온 숫자(인증번호)나 비밀번호를 알려달라고 해요. 누구에게도 알려주면 안 돼요.',
  },
  {
    signal: 'moneyRequest',
    test: (t) => /송금|입금|이체|계좌로|돈\s*(을|좀)?\s*(보내|부쳐|넣어)|대신\s*결제|상품권|기프트\s*카드/.test(t),
    reason: '돈을 보내라고 해요.',
  },
  {
    signal: 'familyImpersonation',
    test: (t) =>
      /(엄마|아빠|어머니|아버지|아버님|어머님)/.test(t) &&
      /(폰|휴대폰|핸드폰|액정).{0,10}(고장|깨|망가|수리|맡겼)|번호\s*바뀌|급하게|급히/.test(t),
    reason: '가족인 척하면서 급한 일이 생겼다고 해요. 진짜 가족인지 원래 번호로 전화해서 확인하세요.',
  },
  {
    signal: 'link',
    test: (t) => /https?:\/\/|www\.|bit\.ly|han\.gl|me2\.do|[a-z0-9-]+\.(com|kr|net|org|ly|me|xyz|top|cc|io)\b/i.test(t),
    reason: '인터넷 주소가 들어 있어요. 누르지 말고, 보낸 곳에 원래 알던 번호로 확인하세요.',
  },
];

export function findDangerSignals(text: string): { signal: DangerSignal; reason: string }[] {
  return RULES.filter((r) => r.test(text)).map(({ signal, reason }) => ({ signal, reason }));
}

const DANGER_NEXT_ACTION = '누르지 말고, 답장하지 마세요. 걱정되면 자녀에게 물어보세요.';
const CHECK_NEXT_ACTION = '문자 속 주소나 번호 말고, 원래 알던 공식 번호로 전화해서 물어보세요.';

/** 1~4번: 보이면 무조건 "누르지 마세요" */
const HARD_SIGNALS: DangerSignal[] = ['remoteApp', 'authCode', 'moneyRequest', 'familyImpersonation'];

/**
 * AI 결과에 규칙 검사를 덧씌운다. (PLAN.md 5-5)
 * - 1~4번 신호가 있으면 무조건 danger.
 * - 5번(인터넷 주소)만 있으면 check. 단, AI가 danger라고 하면 그대로 둔다.
 *   (진짜 택배 문자에도 주소가 있다. 모두 빨간색이면 진짜 경고도 믿지 않게 된다.)
 * - 신호가 없으면 AI 결과를 그대로 둔다. 규칙으로 위험도를 낮추지 않는다.
 */
export function applySafetyRules(result: ExplainResult, sourceText: string): ExplainResult {
  const signals = findDangerSignals(sourceText);
  if (signals.length === 0) return result;
  if (result.kind === 'message' && result.verdict === 'danger') return result;

  const hard = signals.filter((s) => HARD_SIGNALS.includes(s.signal));
  if (hard.length > 0) {
    return { kind: 'message', verdict: 'danger', reason: hard[0].reason, nextAction: DANGER_NEXT_ACTION } satisfies MessageResult;
  }

  // 인터넷 주소만 있음
  if (result.kind === 'message' && result.verdict === 'check') return result;
  return { kind: 'message', verdict: 'check', reason: signals[0].reason, nextAction: CHECK_NEXT_ACTION } satisfies MessageResult;
}
