import { addDays, diffDays, fromKey, makeKey, timeToMinutes, type DateKey } from '@/features/calendar/lib/dates';
import type { CalendarEvent, Occurrence } from '@/features/calendar/types';

/** 이 일정이 그날에 있는지 */
export function occursOn(e: CalendarEvent, day: DateKey): boolean {
  if (day < e.date || e.exceptions.includes(day)) return false;
  if (e.repeat === 'none') return day === e.date;
  if (e.repeat === 'daily') return true;
  if (e.repeat === 'weekly') return diffDays(day, e.date) % 7 === 0;
  const start = fromKey(e.date);
  const d = fromKey(day);
  if (e.repeat === 'monthly') return d.getDate() === start.getDate();
  return d.getDate() === start.getDate() && d.getMonth() === start.getMonth(); // yearly
}

/** from ~ to(포함) 사이의 일정을 날짜·시간 순으로 펼친다. */
export function occurrencesBetween(events: CalendarEvent[], from: DateKey, to: DateKey): Occurrence[] {
  const out: Occurrence[] = [];
  for (let day = from; day <= to; day = addDays(day, 1)) {
    for (const event of events) if (occursOn(event, day)) out.push({ event, date: day });
  }
  return out.sort((a, b) => (a.date === b.date ? timeToMinutes(a.event.time) - timeToMinutes(b.event.time) : a.date < b.date ? -1 : 1));
}

export function occurrencesOn(events: CalendarEvent[], day: DateKey): Occurrence[] {
  return occurrencesBetween(events, day, day);
}

/** 같은 날 같은 시간에 이미 있는 일정 (시간을 모르는 일정은 겹친다고 보지 않는다) */
export function findConflict(
  events: CalendarEvent[],
  day: DateKey,
  time: CalendarEvent['time'],
  ignoreId?: string,
): Occurrence | null {
  if (!time) return null;
  return (
    occurrencesOn(events, day).find(
      (o) => o.event.id !== ignoreId && o.event.time?.hour === time.hour && o.event.time?.minute === time.minute,
    ) ?? null
  );
}

/** 제목으로 찾기: 앞으로 있을 일정 중에서 */
export function findByTitle(events: CalendarEvent[], query: string, today: DateKey, days = 366): Occurrence[] {
  const q = query.replace(/\s/g, '');
  if (!q) return [];
  const matched = events.filter((e) => {
    const t = e.title.replace(/\s/g, '');
    return t.includes(q) || q.includes(t);
  });
  // 되풀이 일정은 가장 가까운 한 번만
  const seen = new Set<string>();
  return occurrencesBetween(matched, today, addDays(today, days)).filter((o) => {
    if (seen.has(o.event.id)) return false;
    seen.add(o.event.id);
    return true;
  });
}

/** 달 칸에 쓰는 날짜들 (일요일부터 시작하는 6주) */
export function monthGrid(year: number, month: number): (DateKey | null)[] {
  const first = makeKey(year, month, 1)!;
  const startDow = fromKey(first).getDay();
  const cells: (DateKey | null)[] = Array(startDow).fill(null);
  for (let d = 1; d <= 31; d++) {
    const k = makeKey(year, month, d);
    if (!k) break;
    cells.push(k);
  }
  while (cells.length % 7) cells.push(null);
  return cells;
}
