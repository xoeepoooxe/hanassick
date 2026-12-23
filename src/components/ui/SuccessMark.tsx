'use client';

import { useEffect, type CSSProperties } from 'react';
import { haptic } from '@/lib/haptic';

/** 새 화면이 다 떠오른 뒤에 체크가 나오도록 기다리는 시간 (StepScreen의 stagger ≈ 0.3초) */
const SETTLE_MS = 320;

/**
 * 해냈을 때 보여주는 초록 체크.
 * 화면이 자리 잡은 뒤 동그라미가 톡 커지고, 이어서 체크 선이 그려진다.
 * 동그라미가 들어오는 순간 휴대폰이 짧게 떨린다(되는 휴대폰만).
 * 체크가 다 그려질 때까지 앱이 다른 화면으로 넘기지 않는다(넘기는 건 언제나 사용자가 누른 버튼).
 */
export function SuccessMark({ size = 72 }: { size?: number }) {
  useEffect(() => {
    const id = window.setTimeout(() => haptic('success'), SETTLE_MS + 120);
    return () => window.clearTimeout(id);
  }, []);
  const style = { width: size, height: size, '--pop-delay': `${SETTLE_MS}ms` } as CSSProperties;
  return (
    <span className="pop chip bg-call text-white shadow-[0_10px_24px_-10px_rgb(15_123_85/0.7)]" style={style}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={2.8}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        style={{ width: size * 0.53, height: size * 0.53, '--draw-delay': `${SETTLE_MS + 260}ms` } as CSSProperties}
      >
        <path className="draw" pathLength={1} d="m5 12.5 4.5 4.5L19 7.5" />
      </svg>
    </span>
  );
}
