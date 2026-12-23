'use client';

import { CAN_CLASSIFY, classifyByServer } from '@/features/intent/api/classifyService';

/** 말하기 화면이 쓰는 AI 분류. 서버가 없으면 available=false라 바로 "못 알아들었어요"로 간다. */
export function useClassifyIntent() {
  return { available: CAN_CLASSIFY, classify: classifyByServer };
}
