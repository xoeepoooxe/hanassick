import { addDays, makeKey, weekday, type DateKey, type Time } from '@/features/calendar/lib/dates';
import type { Repeat } from '@/features/calendar/types';

/**
 * "다음 주 화요일 10시에 치과 가" 같은 말을 날짜·시간·할 일로 나눈다.
 * 모르는 것은 추측하지 않고 비워 두거나 "물어볼 것"으로 남긴다. 저장 전에는 항상 사용자에게 확인한다.
 */

export type AmPm = 'am' | 'pm';

export type ParsedTime =
  | { kind: 'exact'; time: Time }
  /** "10시"처럼 오전·오후를 말하지 않음. guess는 질문에 쓸 짐작 */
  | { kind: 'needAmPm'; hour12: number; minute: number; guess: AmPm };

export type ParsedSchedule = {
  title: string | null;
  date: DateKey | null;
  time: ParsedTime | null;
  repeat: Repeat;
  /** "음력"이라고 말함 (1차에서는 양력만) */
  lunar: boolean;
};

export type ScheduleCommand = 'add' | 'change' | 'delete' | 'query';

const DOW: Record<string, number> = { 일: 0, 월: 1, 화: 2, 수: 3, 목: 4, 금: 5, 토: 6 };
const HOUR_WORDS: Record<string, number> = {
  열한: 11, 열두: 12, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10, 한: 1, 두: 2, 세: 3, 네: 4,
};

export function scheduleCommand(text: string): ScheduleCommand {
  if (/지워|지우|삭제|없애/.test(text)) return 'delete';
  if (/바꿔|바꾸|옮겨|미뤄|변경/.test(text)) return 'change';
  if (/뭐\s*있|뭐가\s*있|언제야|언제지|언제였|몇\s*시야|몇\s*시지|몇\s*시였|일정\s*(알려|보여|읽어)/.test(text)) return 'query';
  return 'add';
}

function cut(text: string, re: RegExp): { rest: string; m: RegExpMatchArray | null } {
  const m = text.match(re);
  if (!m || m.index === undefined) return { rest: text, m: null };
  return { rest: `${text.slice(0, m.index)} ${text.slice(m.index + m[0].length)}`, m };
}

/** 이번 주 월요일 (한 주는 월요일부터) */
function mondayOf(day: DateKey): DateKey {
  const dow = weekday(day);
  return addDays(day, dow === 0 ? -6 : 1 - dow);
}

/** today 이후(오늘 제외) 가장 가까운 그 요일 */
function nextWeekday(today: DateKey, dow: number): DateKey {
  const diff = (dow - weekday(today) + 7) % 7 || 7;
  return addDays(today, diff);
}

const TAIL = '(?:으로|로|에는|에|까지)?';

function parseDate(text: string, today: DateKey): { rest: string; date: DateKey | null } {
  let r = cut(text, new RegExp(`(오늘|금일|내일|낼|모레|글피)${TAIL}`));
  if (r.m) {
    const n = { 오늘: 0, 금일: 0, 내일: 1, 낼: 1, 모레: 2, 글피: 3 }[r.m[1]]!;
    return { rest: r.rest, date: addDays(today, n) };
  }

  r = cut(text, new RegExp(`(다음\\s*주|담주|이번\\s*주)\\s*([월화수목금토일])\\s*요일${TAIL}`));
  if (r.m) {
    const monday = mondayOf(today);
    const base = /이번/.test(r.m[1]) ? monday : addDays(monday, 7);
    const dow = DOW[r.m[2]];
    return { rest: r.rest, date: addDays(base, dow === 0 ? 6 : dow - 1) };
  }

  r = cut(text, new RegExp(`(\\d{1,2})\\s*월\\s*(\\d{1,2})\\s*일${TAIL}`));
  if (r.m) {
    const y = Number(today.slice(0, 4));
    const month = Number(r.m[1]);
    const day = Number(r.m[2]);
    let key = makeKey(y, month, day);
    if (key && key < today) key = makeKey(y + 1, month, day);
    return { rest: r.rest, date: key };
  }

  r = cut(text, new RegExp(`다음\\s*달\\s*(\\d{1,2})\\s*일${TAIL}`));
  if (r.m) {
    const y = Number(today.slice(0, 4));
    const m = Number(today.slice(5, 7));
    return { rest: r.rest, date: m === 12 ? makeKey(y + 1, 1, Number(r.m[1])) : makeKey(y, m + 1, Number(r.m[1])) };
  }

  r = cut(text, new RegExp(`(?<![\\d월])(\\d{1,2})\\s*일(?!\\s*요일)${TAIL}`));
  if (r.m) {
    const y = Number(today.slice(0, 4));
    const m = Number(today.slice(5, 7));
    const day = Number(r.m[1]);
    let key = makeKey(y, m, day);
    if (!key || key < today) key = m === 12 ? makeKey(y + 1, 1, day) : makeKey(y, m + 1, day);
    return { rest: r.rest, date: key };
  }

  r = cut(text, new RegExp(`([월화수목금토일])\\s*요일(?:마다)?${TAIL}`));
  if (r.m) return { rest: r.rest, date: nextWeekday(today, DOW[r.m[1]]) };

  return { rest: text, date: null };
}

function parseTime(text: string): { rest: string; time: ParsedTime | null } {
  const hourWord = '(\\d{1,2}|열한|열두|다섯|여섯|일곱|여덟|아홉|열|한|두|세|네)';
  const re = new RegExp(`(?:(오전|오후|아침|점심|저녁|밤|낮|새벽)\\s*)?${hourWord}\\s*시(?![간장청작])(?:\\s*(\\d{1,2})\\s*분|\\s*(반))?${TAIL}`);
  const { rest, m } = cut(text, re);
  if (!m) return { rest: text, time: null };

  const period = m[1];
  const raw = /\d/.test(m[2]) ? Number(m[2]) : HOUR_WORDS[m[2]];
  const minute = m[4] ? 30 : m[3] ? Math.min(59, Number(m[3])) : 0;
  if (raw > 23) return { rest: text, time: null };

  const exact = (hour: number): ParsedTime => ({ kind: 'exact', time: { hour, minute } });

  if (period) {
    if (period === '오전' || period === '아침' || period === '새벽') return { rest, time: exact(raw === 12 ? 0 : raw) };
    if (period === '낮' || period === '점심') return { rest, time: exact(raw >= 11 ? raw : raw + 12) };
    if (period === '밤') return { rest, time: exact(raw === 12 ? 0 : raw <= 4 ? raw : raw < 12 ? raw + 12 : raw) };
    return { rest, time: exact(raw < 12 ? raw + 12 : raw) }; // 오후, 저녁
  }
  if (raw === 0 || raw >= 13) return { rest, time: exact(raw) };
  const guess: AmPm = raw >= 7 && raw <= 11 ? 'am' : 'pm';
  return { rest, time: { kind: 'needAmPm', hour12: raw, minute, guess } };
}

function parseRepeat(text: string): { rest: string; repeat: Repeat } {
  const table: [RegExp, Repeat][] = [
    [/매일|날마다/, 'daily'],
    [/매주/, 'weekly'],
    [/매달|매월|달마다/, 'monthly'],
    [/매년|해마다/, 'yearly'],
  ];
  for (const [re, repeat] of table) {
    const r = cut(text, re);
    if (r.m) return { rest: r.rest, repeat };
  }
  return { rest: text, repeat: 'none' };
}

/** 날짜·시간을 뺀 나머지에서 할 일 이름만 남긴다. */
export function cleanTitle(text: string): string | null {
  let t = ` ${text.replace(/[?!.,~"'“”]/g, ' ')} `;
  t = t.replace(/\s(나|저|내가|제가|우리|나는|저는)\s/g, ' ');
  t = t.replace(/(기억해|적어|적어둬|메모해|알려|바꿔|옮겨|미뤄|변경해|지워|삭제해|없애)\s*(줘|주세요|줄래|둬)?/g, ' ');
  t = t.replace(/(언제야|언제지|언제였지|언제였어|몇\s*시야|몇\s*시지|몇\s*시였지)/g, ' ');
  t = t.replace(/\s(일정|달력에|달력)\s/g, ' ');
  // "뭐 있어", "뭐가 있지" 같은 묻는 말
  t = t.replace(/(무슨\s*)?(뭐가|뭐|무엇이|무슨\s*일정이?)\s*(있어요|있어|있지|있나|있니|있노|있냐)?/g, ' ');
  t = t.replace(/\s+/g, ' ').trim();
  // "친구 만나" → "친구 만나기"
  t = t.replace(/^(.+?)\s*(을|를)?\s*만나(요|기로\s*했어|야\s*돼|야\s*해)?$/, '$1 만나기');
  // 끝의 "가", "있어" 같은 말
  t = t.replace(/\s*(에\s*)?(가야\s*(돼|해|함|된다)?|가요|간다|갈\s*거야|갈래|가|있어요|있어|있다|있음)$/, '');
  t = t.replace(/^(에는|에|은|는)\s+/, '').replace(/(에서|에는|에|을|를|으로|로)$/, '');
  t = t.replace(/\s+/g, ' ').trim();
  return t ? t.slice(0, 60) : null;
}

export function parseSchedule(text: string, today: DateKey): ParsedSchedule {
  let rest = text;
  const lunarCut = cut(rest, /음력/);
  rest = lunarCut.rest;
  const rep = parseRepeat(rest);
  rest = rep.rest;
  const d = parseDate(rest, today);
  rest = d.rest;
  const tm = parseTime(rest);
  rest = tm.rest;
  return {
    title: cleanTitle(rest),
    date: d.date,
    time: tm.time,
    repeat: rep.repeat,
    lunar: lunarCut.m !== null,
  };
}

/** 오전·오후 대답을 받아 시각으로 */
export function resolveAmPm(t: Extract<ParsedTime, { kind: 'needAmPm' }>, ampm: AmPm): Time {
  const h = t.hour12 % 12;
  return { hour: ampm === 'pm' ? h + 12 : h, minute: t.minute };
}

export const AMPM_LABEL: Record<AmPm, string> = { am: '오전', pm: '오후' };
