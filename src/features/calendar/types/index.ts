import { z } from 'zod';

export const REPEATS = ['none', 'daily', 'weekly', 'monthly', 'yearly'] as const;
export type Repeat = (typeof REPEATS)[number];

export const REPEAT_LABEL: Record<Repeat, string> = {
  none: '',
  daily: '매일',
  weekly: '매주',
  monthly: '매달',
  yearly: '매년',
};

const dateKey = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

export const eventSchema = z.object({
  id: z.string().min(1),
  title: z.string().trim().min(1).max(60),
  /** 처음 날짜(되풀이하면 시작일) */
  date: dateKey,
  /** null이면 하루 종일(시간 모름) */
  time: z.object({ hour: z.number().int().min(0).max(23), minute: z.number().int().min(0).max(59) }).nullable(),
  repeat: z.enum(REPEATS),
  /** 되풀이 일정에서 "이번만" 지우거나 바꾼 날 */
  exceptions: z.array(dateKey),
  /** 고지서에서 온 금액 (달력에 저장해도 되는 값은 제목·날짜·시간·금액뿐) */
  amount: z.string().max(40).nullable(),
});

export type CalendarEvent = z.infer<typeof eventSchema>;
export const eventsSchema = z.array(eventSchema);

/** 달력에 보이는 한 번의 일정 (되풀이 일정을 날짜별로 펼친 것) */
export type Occurrence = { event: CalendarEvent; date: string };

export function newEventId(): string {
  return `e${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}
