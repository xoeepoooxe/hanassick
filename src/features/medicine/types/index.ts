import { z } from 'zod';
import type { Occurrence } from '@/features/calendar/types';

/** 먹었다고 누른 기록 한 개: 어떤 일정의 어느 날 것을 몇 시에 */
export const takenSchema = z.object({
  id: z.string().min(1),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  at: z.object({ hour: z.number().int().min(0).max(23), minute: z.number().int().min(0).max(59) }),
});
export type Taken = z.infer<typeof takenSchema>;
export const takenListSchema = z.array(takenSchema);

/** 오늘 먹을 약 하나와 먹었는지 */
export type MedicineItem = { occ: Occurrence; taken: Taken | null };
