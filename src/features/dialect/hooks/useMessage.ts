'use client';

import { message, type MessageKey } from '@/features/dialect/lib/messages';
import { useSettings } from '@/features/settings/queries/useSettings';

/** 지금 고른 말투로 문구를 돌려준다. */
export function useMessage() {
  const { dialect } = useSettings().settings;
  return (key: MessageKey) => message(key, dialect);
}
