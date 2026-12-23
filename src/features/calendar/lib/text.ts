import { formatDate, formatTime, type DateKey, type Time } from '@/features/calendar/lib/dates';
import { REPEAT_LABEL, type Repeat } from '@/features/calendar/types';

/** 받침이 있으면 a, 없으면 b. 예) 치과를, 은행을 */
export function josa(word: string, withFinal: string, withoutFinal: string): string {
  const last = word.trim().slice(-1);
  const code = last.charCodeAt(0) - 0xac00;
  if (code < 0 || code > 11171) return `${word}${withoutFinal}`;
  return `${word}${code % 28 ? withFinal : withoutFinal}`;
}

export function timeLabel(time: Time | null): string {
  return time ? formatTime(time) : '하루 종일';
}

/** "12월 29일 화요일 오전 10시, 치과" (날짜·시간은 모든 말투에서 표준어) */
export function describe(date: DateKey, time: Time | null, title: string): string {
  return `${formatDate(date)}${time ? ` ${formatTime(time)}` : ''}, ${title}`;
}

export function repeatLabel(repeat: Repeat, date: DateKey): string | null {
  if (repeat === 'none') return null;
  if (repeat === 'weekly') return `매주 ${formatDate(date).split(' ')[2]}마다`;
  if (repeat === 'monthly') return `매달 ${Number(date.slice(8))}일마다`;
  if (repeat === 'yearly') return `매년 ${Number(date.slice(5, 7))}월 ${Number(date.slice(8))}일마다`;
  return REPEAT_LABEL[repeat];
}
