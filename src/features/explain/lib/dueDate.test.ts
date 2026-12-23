import { describe, expect, it } from 'vitest';
import { parseDueDate } from '@/features/explain/lib/dueDate';

const today = '2026-12-23';

describe('고지서 날짜 읽기', () => {
  it.each([
    ['2027년 1월 10일까지', '2027-01-10'],
    ['2027.01.10', '2027-01-10'],
    ['2027-1-10', '2027-01-10'],
    ['1월 10일까지', '2027-01-10'], // 가장 가까운 해 = 내년
    ['12월 31일', '2026-12-31'],
    ['12월 10일', '2026-12-10'], // 지난 날짜를 내년으로 넘기지 않는다
  ])('"%s" → %s', (text, key) => {
    expect(parseDueDate(text, today)).toBe(key);
  });

  it.each(['잘 안 보여요', '말일', '2월 30일', ''])('못 읽으면 null: "%s"', (text) => {
    expect(parseDueDate(text, today)).toBeNull();
  });
});
