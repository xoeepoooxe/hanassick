import { z } from 'zod';

export const TOPICS = ['pension', 'health', 'tax'] as const;
export type Topic = (typeof TOPICS)[number];

export const STEP_IDS = ['confirm', 'prepare', 'wait', 'call', 'check', 'failed', 'done'] as const;
export type StepId = (typeof STEP_IDS)[number];

export type GuideProgress = {
  topic: Topic;
  step: StepId;
  unsureCount: number; // 단계가 바뀌면 0으로 초기화
};

export const progressSchema = z.object({
  topic: z.enum(TOPICS),
  // 완료된 단계는 저장하지 않는다.
  step: z.enum(STEP_IDS).exclude(['done']),
  unsureCount: z.number().int().min(0).max(99),
}) satisfies z.ZodType<GuideProgress>;
