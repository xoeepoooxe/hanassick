'use client';

import { useState, useSyncExternalStore } from 'react';
import { nowTime, todayKey } from '@/features/calendar/lib/now';
import { useCalendar } from '@/features/calendar/queries/useCalendar';
import { skipForNow, skippedToday } from '@/features/medicine/api/skipStorage';
import { readTaken, writeTaken } from '@/features/medicine/api/takenStorage';
import { prune, todaysMedicine } from '@/features/medicine/lib/medicine';
import { type MedicineItem, type Taken } from '@/features/medicine/types';
import { haptic } from '@/lib/haptic';

/** 먹었다는 기록. 여러 화면이 같이 보도록 모듈 하나에 둔다. */
let cache: Taken[] | null = null;
const listeners = new Set<() => void>();
const EMPTY: Taken[] = [];

function get(): Taken[] {
  cache ??= prune(readTaken(), todayKey());
  return cache;
}
function set(next: Taken[]) {
  cache = prune(next, todayKey());
  writeTaken(cache);
  listeners.forEach((l) => l());
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

/** 테스트에서 localStorage를 바꾼 뒤 다시 읽게 한다. */
export function resetTakenCache() {
  cache = null;
}

export function useMedicine() {
  const { events } = useCalendar();
  const taken = useSyncExternalStore(subscribe, get, () => EMPTY);
  const today = todayKey();
  const items: MedicineItem[] = todaysMedicine(events, taken, today);
  // "아직이요"를 누른 약 (앱을 다시 열 때까지 홈에서 묻지 않는다)
  const [skipped, setSkipped] = useState(skippedToday);
  return {
    items,
    markTaken: (item: MedicineItem) => {
      haptic('success');
      set([...get(), { id: item.occ.event.id, date: item.occ.date, at: nowTime() }]);
    },
    skipped,
    skip: (item: MedicineItem) => {
      skipForNow(item.occ.event.id);
      setSkipped((prev) => [...prev, item.occ.event.id]);
    },
    undo: (item: MedicineItem) => set(get().filter((t) => !(t.id === item.occ.event.id && t.date === item.occ.date))),
  };
}
