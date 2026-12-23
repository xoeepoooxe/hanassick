import { describe, expect, it } from 'vitest';
import { clearProgress, readProgress, writeProgress } from '@/features/guide/api/progressStorage';
import { STORAGE_KEYS } from '@/lib/storage/keys';

describe('진행 단계 저장', () => {
  it('저장한 값을 그대로 읽는다', () => {
    writeProgress({ topic: 'pension', step: 'wait', unsureCount: 1 });
    expect(readProgress()).toEqual({ topic: 'pension', step: 'wait', unsureCount: 1 });
  });

  it('완료(done)는 저장하지 않고 지운다', () => {
    writeProgress({ topic: 'pension', step: 'call', unsureCount: 0 });
    writeProgress({ topic: 'pension', step: 'done', unsureCount: 0 });
    expect(localStorage.getItem(STORAGE_KEYS.progress)).toBeNull();
    expect(readProgress()).toBeNull();
  });

  it('clearProgress는 저장값을 지운다', () => {
    writeProgress({ topic: 'pension', step: 'call', unsureCount: 0 });
    clearProgress();
    expect(readProgress()).toBeNull();
  });

  it.each([
    ['깨진 JSON', '{not json'],
    ['모르는 용건', JSON.stringify({ topic: 'bank', step: 'call', unsureCount: 0 })],
    ['모르는 단계', JSON.stringify({ topic: 'pension', step: 'teleport', unsureCount: 0 })],
    ['done 단계', JSON.stringify({ topic: 'pension', step: 'done', unsureCount: 0 })],
    ['음수 횟수', JSON.stringify({ topic: 'pension', step: 'call', unsureCount: -1 })],
    ['문자열 횟수', JSON.stringify({ topic: 'pension', step: 'call', unsureCount: '1' })],
    ['null', 'null'],
  ])('잘못된 값(%s)은 버리고 지운다', (_, raw) => {
    localStorage.setItem(STORAGE_KEYS.progress, raw);
    expect(readProgress()).toBeNull();
    expect(localStorage.getItem(STORAGE_KEYS.progress)).toBeNull();
  });
});
