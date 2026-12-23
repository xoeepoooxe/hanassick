import { STORAGE_KEYS } from '@/lib/storage/keys';
import { getStore, writeJson } from '@/lib/storage/local';

/** 음성 입력이 외부 서버로 갈 수 있다는 안내를 봤는지 */
export function hasSeenVoiceNotice(): boolean {
  try {
    return getStore()?.getItem(STORAGE_KEYS.voiceNotice) === '1';
  } catch {
    return false;
  }
}

export function markVoiceNoticeSeen(): void {
  writeJson(STORAGE_KEYS.voiceNotice, 1);
}
