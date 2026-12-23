import { describe, expect, it } from 'vitest';
import { readSettings, writeSettings } from '@/features/settings/api/settingsStorage';
import { DEFAULT_SETTINGS } from '@/features/settings/types';
import { STORAGE_KEYS } from '@/lib/storage/keys';

describe('설정 저장', () => {
  it('없으면 기본값을 쓴다', () => {
    expect(readSettings()).toEqual(DEFAULT_SETTINGS);
  });

  it('저장한 값을 그대로 읽는다', () => {
    const s = { ...DEFAULT_SETTINGS, textScale: 1.5 as const, children: [{ name: '딸 민지', phone: '010-1234-5678' }] };
    writeSettings(s);
    expect(readSettings()).toEqual(s);
  });

  it('예전처럼 자녀를 한 명(child)만 저장했으면 children으로 옮겨 읽는다', () => {
    const old: Record<string, unknown> = { ...DEFAULT_SETTINGS };
    delete old.children;
    localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify({ ...old, child: { name: '큰아들', phone: '010-1111-2222' } }));
    expect(readSettings().children).toEqual([{ name: '큰아들', phone: '010-1111-2222' }]);
  });

  it.each([
    ['깨진 JSON', '{{'],
    ['허용하지 않는 글자 크기', JSON.stringify({ ...DEFAULT_SETTINGS, textScale: 3 })],
    ['모르는 말투', JSON.stringify({ ...DEFAULT_SETTINGS, dialect: 'jeju' })],
    ['잘못된 전화번호', JSON.stringify({ ...DEFAULT_SETTINGS, children: [{ name: '아들', phone: 'abc' }] })],
    ['자녀 4명', JSON.stringify({ ...DEFAULT_SETTINGS, children: Array(4).fill({ name: '아들', phone: '010-1111-2222' }) })],
  ])('잘못된 값(%s)은 버리고 기본값을 쓴다', (_, raw) => {
    localStorage.setItem(STORAGE_KEYS.settings, raw);
    expect(readSettings()).toEqual(DEFAULT_SETTINGS);
    expect(localStorage.getItem(STORAGE_KEYS.settings)).toBeNull();
  });
});
