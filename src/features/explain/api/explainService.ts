import { applySafetyRules } from '@/features/explain/lib/safety';
import { explainResultSchema, type ExplainResult, type ExplainService } from '@/features/explain/types';
import { API_URL, apiPost } from '@/lib/api/client';

/**
 * 우편물·문자 읽기 서비스.
 *
 * NEXT_PUBLIC_API_URL이 있으면 하나씩 서버(server/)에 묻고, 없으면 브라우저 안의 체험용(mock) 서비스를 쓴다.
 * 화면 코드는 어느 쪽인지 모른다.
 */
export const IS_MOCK = !API_URL;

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

/**
 * 서버에 묻는다. 서버가 AI 답에 위험 신호 규칙을 이미 덧씌워 보낸다.
 * 글은 여기서도 한 번 더 규칙 검사를 한다(두 번 검사해도 위험도는 올라가기만 하니 손해가 없다).
 * 응답은 zod로 다시 검사한다: 모양이 틀리면 예외 → 화면은 "지금은 읽기가 어려워요".
 */
export function createHttpExplainService(baseUrl: string = API_URL): ExplainService {
  return {
    async explain(input, signal) {
      const data = await apiPost('/explain', input, { signal, baseUrl });
      const result = explainResultSchema.parse(data);
      return input.kind === 'text' ? applySafetyRules(result, input.text) : result;
    },
  };
}

export const explainService: ExplainService = IS_MOCK ? mockExplainService : createHttpExplainService();
