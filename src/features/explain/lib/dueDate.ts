import { makeKey, type DateKey } from '@/features/calendar/lib/dates';

/**
 * 고지서에 적힌 "언제까지"를 달력 날짜로 바꾼다. 못 읽으면 null.
 *
 * 달력의 말 해석(parseSchedule)과 다르게, 지난 날짜를 내년으로 넘기지 않는다.
 * 고지서의 날짜는 "이미 지난 납부일"일 수 있기 때문이다. 연도가 없으면 오늘에서 가장 가까운 해로 본다.
 */
export function parseDueDate(text: string, today: DateKey): DateKey | null {
  const full = text.match(/(\d{4})\s*[.\-/년]\s*(\d{1,2})\s*[.\-/월]\s*(\d{1,2})/);
  if (full) return makeKey(Number(full[1]), Number(full[2]), Number(full[3]));

  const md = text.match(/(\d{1,2})\s*월\s*(\d{1,2})\s*일/);
  if (!md) return null;
  const year = Number(today.slice(0, 4));
  const candidates = [year - 1, year, year + 1]
    .map((y) => makeKey(y, Number(md[1]), Number(md[2])))
    .filter((k): k is DateKey => k !== null);
  if (candidates.length === 0) return null;
  const distance = (k: DateKey) => Math.abs(Date.parse(k) - Date.parse(today));
  return candidates.reduce((best, k) => (distance(k) < distance(best) ? k : best));
}
