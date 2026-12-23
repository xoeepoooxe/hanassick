'use client';

import { useCallback } from 'react';
import type { CalendarEvent } from '@/features/calendar/types';
import { useApp } from '@/store/app-state';

export function useCalendar() {
  const { state, dispatch } = useApp();
  const events = state.events;
  const setEvents = useCallback((next: CalendarEvent[]) => dispatch({ type: 'setEvents', events: next }), [dispatch]);
  return {
    events,
    setEvents,
    add: (e: CalendarEvent) => setEvents([...events, e]),
    update: (e: CalendarEvent) => setEvents(events.map((x) => (x.id === e.id ? e : x))),
    remove: (id: string) => setEvents(events.filter((x) => x.id !== id)),
  };
}
