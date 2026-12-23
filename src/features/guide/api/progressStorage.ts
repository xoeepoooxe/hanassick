import { progressSchema, type GuideProgress } from '@/features/guide/types';
import { STORAGE_KEYS } from '@/lib/storage/keys';
import { readJson, removeKey, writeJson } from '@/lib/storage/local';

export function readProgress(): GuideProgress | null {
  return readJson(STORAGE_KEYS.progress, progressSchema);
}

/** 완료(done)는 저장하지 않고 지운다. */
export function writeProgress(progress: GuideProgress): void {
  if (progress.step === 'done') return removeKey(STORAGE_KEYS.progress);
  writeJson(STORAGE_KEYS.progress, progress);
}

export function clearProgress(): void {
  removeKey(STORAGE_KEYS.progress);
}
