import { z } from 'zod';
import { DIALECTS, type Dialect } from '@/features/dialect/types';
import { MAX_CHILDREN, childSchema, type Child } from '@/features/family/types';

export const TEXT_SCALES = [1, 1.25, 1.5] as const;
export type TextScale = (typeof TEXT_SCALES)[number];

export type Settings = {
  dialect: Dialect;
  textScale: TextScale;
  soundOn: boolean;
  children: Child[];
};

export const DEFAULT_SETTINGS: Settings = {
  dialect: 'standard',
  textScale: 1,
  soundOn: true,
  children: [],
};

export const settingsSchema = z.preprocess(
  // 예전에는 자녀를 한 명(child)만 저장했다. 읽을 때 children으로 옮긴다.
  (raw) => {
    if (!raw || typeof raw !== 'object') return raw;
    const { child, children, ...rest } = raw as Record<string, unknown>;
    return { ...rest, children: children ?? (child ? [child] : []) };
  },
  z.object({
    dialect: z.enum(DIALECTS),
    textScale: z.union([z.literal(1), z.literal(1.25), z.literal(1.5)]),
    soundOn: z.boolean(),
    children: z.array(childSchema).max(MAX_CHILDREN),
  }),
) satisfies z.ZodType<Settings>;
