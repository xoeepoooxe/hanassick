/**
 * 날짜는 'YYYY-MM-DD' 문자열(휴대폰의 현지 날짜)로 다룬다.
 * 시간대 때문에 하루가 밀리지 않게 Date는 계산할 때만 잠깐 쓴다.
 */
export type DateKey = string;

export const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'] as const;

export function toKey(d: Date): DateKey {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function fromKey(key: DateKey): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(key: DateKey, n: number): DateKey {
  const d = fromKey(key);
  d.setDate(d.getDate() + n);
  return toKey(d);
}

/** 그 달에 없는 날(2월 30일 등)이면 null */
export function makeKey(year: number, month: number, day: number): DateKey | null {
  const d = new Date(year, month - 1, day);
  if (d.getFullYear() !== year || d.getMonth() !== month - 1 || d.getDate() !== day) return null;
  return toKey(d);
}

export function weekday(key: DateKey): number {
  return fromKey(key).getDay();
}

export function diffDays(a: DateKey, b: DateKey): number {
  return Math.round((fromKey(a).getTime() - fromKey(b).getTime()) / 86_400_000);
}

/** "12월 29일 화요일" */
export function formatDate(key: DateKey): string {
  const d = fromKey(key);
  return `${d.getMonth() + 1}월 ${d.getDate()}일 ${WEEKDAYS[d.getDay()]}요일`;
}

export type Time = { hour: number; minute: number }; // 0~23시

/** "오전 10시", "오후 3시 30분", "낮 12시", "밤 12시" */
export function formatTime(t: Time): string {
  const { hour, minute } = t;
  let label: string;
  if (hour === 0) label = '밤 12시';
  else if (hour === 12) label = '낮 12시';
  else if (hour < 12) label = `오전 ${hour}시`;
  else label = `오후 ${hour - 12}시`;
  return minute ? `${label} ${minute}분` : label;
}

export function timeToMinutes(t: Time | null): number {
  return t ? t.hour * 60 + t.minute : -1;
}

/** 오늘·내일이면 그렇게, 아니면 날짜로 */
export function relativeDayLabel(key: DateKey, today: DateKey): string | null {
  const diff = diffDays(key, today);
  if (diff === 0) return '오늘';
  if (diff === 1) return '내일';
  if (diff === 2) return '모레';
  return null;
}
