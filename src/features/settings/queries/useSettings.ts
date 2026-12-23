'use client';

import { useCallback } from 'react';
import type { Settings } from '@/features/settings/types';
import { useApp } from '@/store/app-state';

/** 설정 읽기·바꾸기. 바꾸면 휴대폰에 저장된다(store가 api로 저장). */
export function useSettings() {
  const { state, dispatch } = useApp();
  const save = useCallback((settings: Settings) => dispatch({ type: 'updateSettings', settings }), [dispatch]);
  return {
    settings: state.settings,
    /** 말투를 아직 안 고른 첫 실행 */
    firstRun: state.firstRun,
    save,
    /** 일부만 바꾸기 */
    update: (patch: Partial<Settings>) => save({ ...state.settings, ...patch }),
  };
}
