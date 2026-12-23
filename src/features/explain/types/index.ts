import { z } from 'zod';

/** AI 응답은 이 형태만 허용한다. (PLAN.md 7. 핵심 타입) */
export const explainResultSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('letter'),
    title: z.string(), // 무엇인지
    amount: z.string().nullable(),
    dueDate: z.string().nullable(),
    summary: z.string(),
    nextAction: z.string(),
  }),
  z.object({
    kind: z.literal('message'),
    verdict: z.enum(['danger', 'check']),
    reason: z.string(),
    nextAction: z.string(),
  }),
  z.object({ kind: z.literal('unreadable') }),
]);

export type ExplainResult = z.infer<typeof explainResultSchema>;
export type MessageResult = Extract<ExplainResult, { kind: 'message' }>;
export type LetterResult = Extract<ExplainResult, { kind: 'letter' }>;

export type ExplainInput =
  | { kind: 'photo'; jpegDataUrl: string }
  | { kind: 'text'; text: string };

export interface ExplainService {
  /** 실패하면 예외를 던진다. 화면은 안전한 실패 문구를 보여준다. */
  explain(input: ExplainInput, signal?: AbortSignal): Promise<ExplainResult>;
}
