import { addDays, timeToMinutes, type DateKey, type Time } from '@/features/calendar/lib/dates';
import { occurrencesOn } from '@/features/calendar/lib/occurrences';
import type { CalendarEvent } from '@/features/calendar/types';
import type { MedicineItem, Taken } from '@/features/medicine/types';

/**
 * 달력 일정 중 약 먹는 일정인지 제목으로 가린다.
 * "혈압약", "약 먹기", "당뇨약", "영양제", "인슐린"은 약이고
 * "약속", "약국", "예약", "계약", "절약"은 약이 아니다.
 */
const MEDICINE = /(?<![예계절요공협규조])약(?![속국])|영양제|인슐린/;

export function isMedicine(title: string): boolean {
  return MEDICINE.test(title);
}

/** 기록은 일주일만 둔다. */
export function prune(list: Taken[], today: DateKey): Taken[] {
  const from = addDays(today, -6);
  return list.filter((t) => t.date >= from && t.date <= today);
}

/** 오늘 먹을 약과 먹었는지 */
export function todaysMedicine(events: CalendarEvent[], taken: Taken[], today: DateKey): MedicineItem[] {
  return occurrencesOn(events, today)
    .filter((o) => isMedicine(o.event.title))
    .map((occ) => ({ occ, taken: taken.find((t) => t.id === occ.event.id && t.date === today) ?? null }));
}

/** 홈에서 "드셨어요?"라고 물을 약: 아직 안 먹었고, 시간이 됐거나 한 시간 안에 먹을 것 중 가장 이른 것 */
export function dueMedicine(items: MedicineItem[], now: Time, skipped: string[] = []): MedicineItem | null {
  const soon = timeToMinutes(now) + 60;
  return (
    items.find(
      (i) => !i.taken && !skipped.includes(i.occ.event.id) && (i.occ.event.time === null || timeToMinutes(i.occ.event.time) <= soon),
    ) ?? null
  );
}
