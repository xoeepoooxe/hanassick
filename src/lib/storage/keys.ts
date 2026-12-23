/** 휴대폰(localStorage)에 저장하는 키. 모양이 바뀌면 끝의 v 숫자를 올린다. */
export const STORAGE_KEYS = {
  settings: 'hanassik.settings.v1',
  progress: 'hanassik.progress.v1',
  voiceNotice: 'hanassik.voiceNotice.v1',
  events: 'hanassik.events.v1',
  taken: 'hanassik.medTaken.v1',
} as const;
