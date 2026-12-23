'use client';

import { IS_MOCK, explainService } from '@/features/explain/api/explainService';
import type { ExplainService } from '@/features/explain/types';

/**
 * 우편물·문자 읽기 요청.
 * 화면은 이 훅만 쓰고, 실제로 어디에 묻는지(지금은 체험용, 나중에 서버)는 api/가 정한다.
 * 테스트에서는 service를 넣어 바꿔 끼운다.
 */
export function useExplain(service: ExplainService = explainService) {
  return { explain: service.explain.bind(service), isMock: IS_MOCK };
}
