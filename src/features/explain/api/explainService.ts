import { applySafetyRules } from '@/features/explain/lib/safety';
import { explainResultSchema, type ExplainResult, type ExplainService } from '@/features/explain/types';

/**
 * 우편물·문자 읽기 서비스.
 *
 * 지금은 서버가 없어서 브라우저 안의 체험용(mock) 서비스를 쓴다.
 * 백엔드 단계에서 `/api/explain`(Route Handler)을 부르는 서비스로 바꾸고 IS_MOCK을 false로 한다.
 * 화면 코드는 바꾸지 않아도 된다.
 */
export const IS_MOCK = true;

function wait(ms: number, signal?: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const t = setTimeout(resolve, ms);
    signal?.addEventListener('abort', () => {
      clearTimeout(t);
      reject(new DOMException('aborted', 'AbortError'));
    });
  });
}

/** 체험용: 글은 규칙 검사로, 사진은 예시 고지서 결과로 답한다. "안전해요"는 절대 내지 않는다. */
export const mockExplainService: ExplainService = {
  async explain(input, signal) {
    await wait(1200, signal);

    if (input.kind === 'text') {
      const base: ExplainResult = {
        kind: 'message',
        verdict: 'check',
        reason: '이 글만으로는 누가 보냈는지 알 수 없어요.',
        nextAction: '문자 속 번호나 주소 말고, 원래 알던 공식 번호로 전화해서 물어보세요.',
      };
      return explainResultSchema.parse(applySafetyRules(base, input.text));
    }

    return explainResultSchema.parse({
      kind: 'letter',
      title: '건강보험료 고지서 (예시)',
      amount: '38,250원',
      dueDate: null,
      summary: '이번 달에 낼 건강보험료를 알려주는 종이예요.',
      nextAction: '은행이나 우체국에서 내거나, 자동이체가 되어 있는지 자녀에게 물어보세요.',
    });
  },
};

export const explainService: ExplainService = mockExplainService;
