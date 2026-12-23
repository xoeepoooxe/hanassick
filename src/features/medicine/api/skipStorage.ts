import { todayKey } from '@/features/calendar/lib/now';

/** "아직이요"를 누른 약은 앱을 다시 열 때까지 홈에서 묻지 않는다. */
const SKIP_KEY = 'hanassik.medSkip';
export function skippedToday(): string[] {
  try {
    const raw = JSON.parse(sessionStorage.getItem(SKIP_KEY) ?? '{}') as { date?: string; ids?: string[] };
    return raw.date === todayKey() && Array.isArray(raw.ids) ? raw.ids : [];
  } catch {
    return [];
  }
}
export function skipForNow(id: string) {
  try {
    sessionStorage.setItem(SKIP_KEY, JSON.stringify({ date: todayKey(), ids: [...skippedToday(), id] }));
  } catch {}
}
