import type { Intent } from '@/features/intent/types';
import { API_URL, apiPost, type ApiSchemas } from '@/lib/api/client';

type ServerIntent = NonNullable<ApiSchemas['IntentResponse']['intent']>;

/** 서버의 평평한 이름 → 앱의 Intent. 연금·건강보험·세금은 topic으로 묶는다. */
export function toIntent(kind: ServerIntent): Intent {
  switch (kind) {
    case 'pension':
    case 'health':
    case 'tax':
      return { kind: 'topic', topic: kind };
    default:
      return { kind };
  }
}

/** 서버가 있을 때만 AI로 분류할 수 있다. */
export const CAN_CLASSIFY = Boolean(API_URL);

/**
 * 키워드로 못 알아들은 말을 서버(AI)에 한 번 더 묻는다.
 * 모르거나 실패하면 null — 화면은 "잘 못 알아들었어요"와 도움 고르기를 보여준다.
 */
export async function classifyByServer(text: string, signal?: AbortSignal, baseUrl: string = API_URL): Promise<Intent | null> {
  try {
    const { intent } = await apiPost('/intent', { text }, { signal, baseUrl });
    return intent ? toIntent(intent) : null;
  } catch {
    return null;
  }
}
