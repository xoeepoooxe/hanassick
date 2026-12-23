import { eventsSchema, type CalendarEvent } from '@/features/calendar/types';
import { STORAGE_KEYS } from '@/lib/storage/keys';
import { readJson, writeJson } from '@/lib/storage/local';

/** 달력 일정. 제목·날짜·시간·금액만 저장한다. 망가진 값이면 빈 달력. */
export function readEvents(): CalendarEvent[] {
  return readJson(STORAGE_KEYS.events, eventsSchema) ?? [];
}

export function writeEvents(events: CalendarEvent[]): void {
  writeJson(STORAGE_KEYS.events, events);
}
