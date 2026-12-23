'use client';

import { useEffect } from 'react';
import { rememberSpoken } from '@/features/voice/lib/lastSpoken';

/** 이 화면의 안내를 기억한다. 말하기 화면 자체는 기억하지 않는다(skip). */
export function useRemember(text: string, skip = false) {
  useEffect(() => {
    if (!skip) rememberSpoken(text, window.location.pathname);
  }, [text, skip]);
}
