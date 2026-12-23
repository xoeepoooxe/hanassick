'use client';

import type { Child } from '@/features/family/types';
import { useSettings } from '@/features/settings/queries/useSettings';

/** 자녀용 설정에 넣은 자녀들 (최대 3명) */
export function useChildren(): Child[] {
  return useSettings().settings.children;
}
