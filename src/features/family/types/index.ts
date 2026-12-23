import { z } from 'zod';

export type Child = { name: string; phone: string };

/** 자녀는 3명까지 */
export const MAX_CHILDREN = 3;

/** 휴대폰·일반 전화번호. 하이픈은 있어도 되고 없어도 된다. */
export const phoneSchema = z
  .string()
  .trim()
  .regex(/^0\d{1,2}-?\d{3,4}-?\d{4}$/, '전화번호 형식이 아니에요');

export const childSchema = z.object({
  name: z.string().trim().min(1).max(20),
  phone: phoneSchema,
}) satisfies z.ZodType<Child>;
