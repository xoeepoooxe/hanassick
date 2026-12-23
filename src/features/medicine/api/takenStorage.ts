import { takenListSchema, type Taken } from '@/features/medicine/types';
import { STORAGE_KEYS } from '@/lib/storage/keys';
import { readJson, writeJson } from '@/lib/storage/local';

/** 약 먹었다고 누른 기록(일정 id, 날짜, 누른 시각). 일주일 치만 둔다. */
export function readTaken(): Taken[] {
  return readJson(STORAGE_KEYS.taken, takenListSchema) ?? [];
}

export function writeTaken(list: Taken[]): void {
  writeJson(STORAGE_KEYS.taken, list);
}
