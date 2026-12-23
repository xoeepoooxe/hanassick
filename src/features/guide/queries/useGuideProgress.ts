'use client';

import { useCallback } from 'react';
import type { GuideEvent } from '@/features/guide/lib/machine';
import type { GuideProgress, Topic } from '@/features/guide/types';
import { progressFor, useApp } from '@/store/app-state';

/** 전화 안내의 진행 단계. 바뀔 때마다 휴대폰에 저장되어 다른 앱에 다녀와도 이어진다. */
export function useGuideProgress() {
  const { state, dispatch } = useApp();
  return {
    /** 저장된 진행 (없으면 null) */
    progress: state.progress,
    /** 이 용건의 현재 단계. 다른 용건이거나 없으면 처음 단계 */
    progressFor: (topic: Topic): GuideProgress => progressFor(state, topic),
    start: useCallback((topic: Topic) => dispatch({ type: 'startGuide', topic }), [dispatch]),
    send: useCallback((topic: Topic, event: GuideEvent) => dispatch({ type: 'guideEvent', topic, event }), [dispatch]),
    clear: useCallback(() => dispatch({ type: 'clearProgress' }), [dispatch]),
  };
}
