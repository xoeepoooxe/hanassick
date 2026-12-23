import { describe, expect, it } from 'vitest';
import type { CalendarEvent } from '@/features/calendar/types';
import { dueMedicine, isMedicine, prune, todaysMedicine } from '@/features/medicine/lib/medicine';

const ev = (p: Partial<CalendarEvent>): CalendarEvent => ({
  id: 'x', title: '혈압약', date: '2026-12-01', time: { hour: 8, minute: 0 }, repeat: 'daily', exceptions: [], amount: null, ...p,
});

describe('약 일정 가리기', () => {
  it.each(['혈압약', '혈압약 먹기', '약 먹기', '당뇨약', '영양제', '인슐린 주사'])('"%s"는 약', (t) => expect(isMedicine(t)).toBe(true));
  it.each(['친구 약속', '약국 가기', '병원 예약', '계약서', '치과'])('"%s"는 약이 아님', (t) => expect(isMedicine(t)).toBe(false));
});

describe('오늘 약', () => {
  const today = '2026-12-23';
  const events = [ev({ id: 'a' }), ev({ id: 'b', title: '저녁 약', time: { hour: 19, minute: 0 } }), ev({ id: 'c', title: '치과' })];

  it('약 일정만 고르고 먹은 기록을 붙인다', () => {
    const items = todaysMedicine(events, [{ id: 'a', date: today, at: { hour: 8, minute: 12 } }], today);
    expect(items.map((i) => [i.occ.event.id, i.taken?.at.minute ?? null])).toEqual([['a', 12], ['b', null]]);
  });

  it('때가 된 약만 묻고, 한 시간 전부터 묻는다', () => {
    const items = todaysMedicine(events, [], today);
    expect(dueMedicine(items, { hour: 6, minute: 0 })).toBeNull();
    expect(dueMedicine(items, { hour: 7, minute: 0 })?.occ.event.id).toBe('a');
    expect(dueMedicine(items, { hour: 20, minute: 0 }, ['a'])?.occ.event.id).toBe('b');
  });

  it('기록은 일주일만 둔다', () => {
    const at = { hour: 8, minute: 0 };
    expect(prune([{ id: 'a', date: '2026-12-16', at }, { id: 'a', date: '2026-12-17', at }], today)).toHaveLength(1);
  });
});
