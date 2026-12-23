import { toKey, type DateKey, type Time } from '@/features/calendar/lib/dates';

/** 오늘·지금. 휴대폰의 현지 시각 기준 */
export function todayKey(): DateKey {
  return toKey(new Date());
}

export function nowTime(): Time {
  const d = new Date();
  return { hour: d.getHours(), minute: d.getMinutes() };
}

/** 그 날짜·시간이 이미 지났는지 */
export function isPast(date: DateKey, time: Time | null): boolean {
  const today = todayKey();
  if (date < today) return true;
  if (date > today || !time) return false;
  const now = nowTime();
  return time.hour * 60 + time.minute < now.hour * 60 + now.minute;
}
