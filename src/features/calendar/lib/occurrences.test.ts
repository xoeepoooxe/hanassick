import { describe, expect, it } from 'vitest';
import { findByTitle, findConflict, monthGrid, occurrencesBetween, occursOn } from '@/features/calendar/lib/occurrences';
import type { CalendarEvent } from '@/features/calendar/types';

const ev = (p: Partial<CalendarEvent>): CalendarEvent => ({
  id: p.id ?? 'x',
  title: p.title ?? '치과',
  date: p.date ?? '2026-12-29',
  time: p.time === undefined ? { hour: 10, minute: 0 } : p.time,
  repeat: p.repeat ?? 'none',
  exceptions: p.exceptions ?? [],
  amount: null,
});

describe('occursOn', () => {
  it('한 번 일정', () => {
    expect(occursOn(ev({}), '2026-12-29')).toBe(true);
    expect(occursOn(ev({}), '2026-12-30')).toBe(false);
  });
  it('매주: 시작일 이후 같은 요일, "이번만" 지운 날은 빠진다', () => {
    const e = ev({ repeat: 'weekly', date: '2026-12-28', exceptions: ['2027-01-04'] });
    expect(occursOn(e, '2026-12-21')).toBe(false);
    expect(occursOn(e, '2026-12-28')).toBe(true);
    expect(occursOn(e, '2027-01-04')).toBe(false);
    expect(occursOn(e, '2027-01-11')).toBe(true);
  });
  it('매달·매년', () => {
    expect(occursOn(ev({ repeat: 'monthly', date: '2026-12-10' }), '2027-02-10')).toBe(true);
    expect(occursOn(ev({ repeat: 'yearly', date: '2026-12-10' }), '2027-12-10')).toBe(true);
    expect(occursOn(ev({ repeat: 'yearly', date: '2026-12-10' }), '2027-11-10')).toBe(false);
  });
});

describe('occurrencesBetween', () => {
  it('날짜·시간 순서, 시간 모르는 일정이 먼저', () => {
    const list = occurrencesBetween(
      [ev({ id: 'a', time: { hour: 15, minute: 0 } }), ev({ id: 'b', time: null }), ev({ id: 'c', date: '2026-12-24' })],
      '2026-12-23',
      '2026-12-31',
    );
    expect(list.map((o) => o.event.id)).toEqual(['c', 'b', 'a']);
  });
});

describe('findConflict / findByTitle', () => {
  const events = [ev({ id: 'a' }), ev({ id: 'b', title: '안과', date: '2027-01-05' })];
  it('같은 날 같은 시간이면 겹친다', () => {
    expect(findConflict(events, '2026-12-29', { hour: 10, minute: 0 })?.event.id).toBe('a');
    expect(findConflict(events, '2026-12-29', { hour: 11, minute: 0 })).toBeNull();
    expect(findConflict(events, '2026-12-29', null)).toBeNull();
    expect(findConflict(events, '2026-12-29', { hour: 10, minute: 0 }, 'a')).toBeNull();
  });
  it('제목으로 앞으로 있을 일정을 찾는다', () => {
    expect(findByTitle(events, '치과', '2026-12-23').map((o) => o.event.id)).toEqual(['a']);
    expect(findByTitle(events, '치과', '2026-12-30')).toEqual([]);
  });
});

it('monthGrid: 2026년 12월은 화요일(칸 2)부터', () => {
  const g = monthGrid(2026, 12);
  expect(g.slice(0, 3)).toEqual([null, null, '2026-12-01']);
  expect(g.length % 7).toBe(0);
});
