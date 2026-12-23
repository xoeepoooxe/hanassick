import { useId } from 'react';

/**
 * 하나씩 로고: 한글 "ㅎ"을 모자 쓴 웃는 어르신 얼굴로.
 * - 짧은 획 + 긴 획 = 모자
 * - 동그라미(ㅇ) = 눈과 입이 있는 웃는 얼굴
 * public/icon.svg, src/app/icon.svg 와 같은 그림이다.
 */
export function LogoMark({ size = 40, className }: { size?: number; className?: string }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FF9A4D" />
          <stop offset="1" stopColor="#D9500A" />
        </linearGradient>
      </defs>
      <rect width="512" height="512" rx="128" fill={`url(#${id}-bg)`} />
      <rect x="214" y="92" width="84" height="40" rx="20" fill="#fff" />
      <rect x="120" y="160" width="272" height="44" rx="22" fill="#fff" />
      <circle cx="256" cy="324" r="94" fill="none" stroke="#fff" strokeWidth="42" />
      <circle cx="225" cy="302" r="15" fill="#fff" />
      <circle cx="287" cy="302" r="15" fill="#fff" />
      <path d="M222 342q34 30 68 0" fill="none" stroke="#fff" strokeWidth="20" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="flex items-center gap-[10px]">
      <LogoMark size={42} />
      {compact ? null : <span className="text-title font-extrabold tracking-[-0.04em] text-ink">하나씩</span>}
    </span>
  );
}
