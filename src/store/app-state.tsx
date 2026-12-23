'use client';

import { createContext, useContext, useEffect, useReducer, type Dispatch, type ReactNode } from 'react';
import { readEvents, writeEvents } from '@/features/calendar/api/eventsStorage';
import type { CalendarEvent } from '@/features/calendar/types';
import { clearProgress, readProgress, writeProgress } from '@/features/guide/api/progressStorage';
import { startGuide, transition, type GuideEvent } from '@/features/guide/lib/machine';
import { type GuideProgress, type Topic } from '@/features/guide/types';
import { hasStoredSettings, readSettings, writeSettings } from '@/features/settings/api/settingsStorage';
import { DEFAULT_SETTINGS, type Settings } from '@/features/settings/types';

export type AppState = {
  /** localStorage를 읽기 전에는 false. 읽기 전 화면이 깜빡이지 않게 한다. */
  hydrated: boolean;
  /** 저장된 설정이 없으면 첫 실행. 말투 선택 화면으로 보낸다. */
  firstRun: boolean;
  settings: Settings;
  progress: GuideProgress | null;
  /** 달력 일정 */
  events: CalendarEvent[];
};

export type AppAction =
  | { type: 'hydrate'; settings: Settings; progress: GuideProgress | null; firstRun: boolean; events: CalendarEvent[] }
  | { type: 'setEvents'; events: CalendarEvent[] }
  | { type: 'updateSettings'; settings: Settings }
  | { type: 'startGuide'; topic: Topic }
  | { type: 'guideEvent'; topic: Topic; event: GuideEvent }
  | { type: 'clearProgress' };

export const initialAppState: AppState = {
  hydrated: false,
  firstRun: false,
  settings: DEFAULT_SETTINGS,
  progress: null,
  events: [],
};

/** 이 용건의 현재 진행 상태. 저장된 게 없거나 다른 용건이면 처음 단계. */
export function progressFor(state: AppState, topic: Topic): GuideProgress {
  return state.progress?.topic === topic ? state.progress : startGuide(topic);
}

export function appReducer(state: AppState, action: AppAction): AppState {
  switch (action.type) {
    case 'hydrate':
      return { hydrated: true, firstRun: action.firstRun, settings: action.settings, progress: action.progress, events: action.events };
    case 'setEvents':
      return { ...state, events: action.events };
    case 'updateSettings':
      return { ...state, firstRun: false, settings: action.settings };
    case 'startGuide':
      return { ...state, progress: startGuide(action.topic) };
    case 'guideEvent': {
      const result = transition(progressFor(state, action.topic), action.event);
      return { ...state, progress: result.kind === 'exit' ? null : result.progress };
    }
    case 'clearProgress':
      return { ...state, progress: null };
  }
}

const AppContext = createContext<{ state: AppState; dispatch: Dispatch<AppAction> } | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialAppState);

  // 처음 한 번 저장된 설정과 진행 단계를 불러온다.
  useEffect(() => {
    dispatch({
      type: 'hydrate',
      firstRun: !hasStoredSettings(),
      settings: readSettings(),
      progress: readProgress(),
      events: readEvents(),
    });
  }, []);

  // 바뀔 때마다 저장한다. 완료(done)는 writeProgress 안에서 지운다.
  useEffect(() => {
    if (!state.hydrated) return;
    // 첫 실행에서 말투를 고르기 전에는 설정을 저장하지 않는다.
    if (!state.firstRun) writeSettings(state.settings);
    if (state.progress) writeProgress(state.progress);
    else clearProgress();
  }, [state.hydrated, state.firstRun, state.settings, state.progress]);

  // 일정은 따로 저장한다(안내를 끝내도 지우지 않는다).
  useEffect(() => {
    if (state.hydrated) writeEvents(state.events);
  }, [state.hydrated, state.events]);

  // 글자 크기: 모든 크기를 rem으로 쓰므로 루트 글자 크기만 바꾸면 된다.
  useEffect(() => {
    document.documentElement.style.fontSize = `${state.settings.textScale * 100}%`;
  }, [state.settings.textScale]);

  return <AppContext.Provider value={{ state, dispatch }}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp은 AppProvider 안에서만 쓸 수 있어요');
  return ctx;
}
