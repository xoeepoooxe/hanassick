import { describe, expect, it } from 'vitest';
import { formatDate, formatTime } from '@/features/calendar/lib/dates';
import { cleanTitle, parseSchedule, resolveAmPm, scheduleCommand } from '@/features/calendar/lib/parse';

// 2026-12-23 수요일
const TODAY = '2026-12-23';
const p = (text: string) => parseSchedule(text, TODAY);

describe('parseSchedule', () => {
  it('다음 주 화요일 10시에 치과 가 → 12월 29일 화요일, 오전인지 물어볼 10시, 치과', () => {
    const r = p('다음 주 화요일 10시에 치과 가');
    expect(r.date).toBe('2026-12-29');
    expect(formatDate(r.date!)).toBe('12월 29일 화요일');
    expect(r.time).toEqual({ kind: 'needAmPm', hour12: 10, minute: 0, guess: 'am' });
    expect(r.title).toBe('치과');
    expect(r.repeat).toBe('none');
  });

  it.each([
    ['내일 병원 가', '2026-12-24', null, '병원'],
    ['오늘 오후 3시 치과', '2026-12-23', '오후 3시', '치과'],
    ['모레 아침 8시 반에 약수터', '2026-12-25', '오전 8시 30분', '약수터'],
    ['금요일 오후 3시 반 미용실', '2026-12-25', '오후 3시 30분', '미용실'],
    ['이번 주 토요일 저녁 6시 동창회', '2026-12-26', '오후 6시', '동창회'],
    ['1월 10일까지 고지서 내는 날 기억해줘', '2027-01-10', null, '고지서 내는 날'],
    ['12월 30일 14시 은행', '2026-12-30', '오후 2시', '은행'],
    ['15일에 친구 만나', '2027-01-15', null, '친구 만나기'],
    ['25일 낮 12시 점심 약속', '2026-12-25', '낮 12시', '점심 약속'],
    ['다음 달 3일 안과', '2027-01-03', null, '안과'],
  ])('"%s"', (text, date, time, title) => {
    const r = p(text);
    expect(r.date).toBe(date);
    expect(r.time?.kind === 'exact' ? formatTime(r.time.time) : null).toBe(time);
    expect(r.title).toBe(title);
  });

  it('한국어 시간 말: 열한 시 → 오전인지 물어본다', () => {
    expect(p('25일 열한 시에 은행').time).toEqual({ kind: 'needAmPm', hour12: 11, minute: 0, guess: 'am' });
    expect(p('내일 세 시 미용실').time).toEqual({ kind: 'needAmPm', hour12: 3, minute: 0, guess: 'pm' });
  });

  it('되풀이: 매주 월요일 아침 9시 운동', () => {
    const r = p('매주 월요일 아침 9시 운동');
    expect(r).toMatchObject({ repeat: 'weekly', date: '2026-12-28', title: '운동' });
    expect(r.time).toEqual({ kind: 'exact', time: { hour: 9, minute: 0 } });
  });

  it('날짜가 없으면 비워 둔다(추측하지 않음)', () => {
    expect(p('딸 생일 기억해줘')).toMatchObject({ date: null, time: null, title: '딸 생일' });
  });

  it('음력이라고 말하면 표시한다', () => {
    expect(p('음력 3월 3일 제사').lunar).toBe(true);
  });

  it('"시간", "시장"은 시각이 아니다', () => {
    expect(p('내일 시장 가').time).toBeNull();
    expect(p('내일 시장 가').title).toBe('시장');
  });

  it('없는 날짜(2월 30일)는 비워 둔다', () => {
    expect(p('2월 30일 병원').date).toBeNull();
  });
});

describe('scheduleCommand', () => {
  it.each([
    ['다음 주 화요일 10시에 치과 가', 'add'],
    ['딸 생일 기억해줘', 'add'],
    ['치과 지워줘', 'delete'],
    ['치과 수요일로 바꿔줘', 'change'],
    ['오늘 뭐 있어?', 'query'],
    ['치과 언제야', 'query'],
  ])('"%s" → %s', (text, cmd) => {
    expect(scheduleCommand(text)).toBe(cmd);
  });

  it('바꾸기: 대상 이름과 새 날짜를 나눈다', () => {
    const r = p('치과 수요일로 바꿔줘');
    expect(r.title).toBe('치과');
    expect(r.date).toBe('2026-12-30');
  });

  it('질문: 치과 언제야 → 치과', () => {
    expect(cleanTitle('치과 언제야')).toBe('치과');
  });
});

describe('resolveAmPm', () => {
  it('오전/오후 대답으로 시각을 정한다', () => {
    expect(resolveAmPm({ kind: 'needAmPm', hour12: 10, minute: 0, guess: 'am' }, 'am')).toEqual({ hour: 10, minute: 0 });
    expect(resolveAmPm({ kind: 'needAmPm', hour12: 3, minute: 30, guess: 'pm' }, 'pm')).toEqual({ hour: 15, minute: 30 });
    expect(resolveAmPm({ kind: 'needAmPm', hour12: 12, minute: 0, guess: 'pm' }, 'pm')).toEqual({ hour: 12, minute: 0 });
  });
});
