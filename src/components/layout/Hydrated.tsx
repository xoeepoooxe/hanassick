'use client';

import type { ReactNode } from 'react';
import { useApp } from '@/store/app-state';

/**
 * 저장된 값을 읽은 뒤에만 그린다.
 * 읽기 전 단계가 잠깐 보였다 바뀌면 어르신이 혼란스러워한다.
 * (긴급 안내 화면은 저장값과 상관없이 바로 보여야 하므로 쓰지 않는다.)
 */
export function Hydrated({ children }: { children: ReactNode }) {
  const { state } = useApp();
  return state.hydrated ? children : null;
}
