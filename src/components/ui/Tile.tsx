import type { ReactNode } from 'react';
import Link from 'next/link';
import { TONE_CHIP, type Tone } from '@/components/ui/tone';

type Props = {
  title: string;
  description: string;
  icon: ReactNode;
  tone: Tone;
} & ({ href: string; onClick?: () => void } | { href?: undefined; onClick: () => void });

const className =
  'card flex h-full min-h-16 w-full flex-col items-start gap-[14px] p-[18px] text-left hover:bg-soft-press pressable focus-ring';

/** 홈의 네모 버튼: 색 칩 + 아이콘 + 이름 + 설명 */
export function Tile({ title, description, icon, tone, ...action }: Props) {
  const content = (
    <>
      <span className={`chip size-[48px] ${TONE_CHIP[tone]}`}>{icon}</span>
      <span className="flex flex-col">
        <span className="text-button font-bold leading-snug tracking-[-0.02em]">{title}</span>
        <span className="text-body-sm leading-snug text-ink-soft">{description}</span>
      </span>
    </>
  );

  if (action.href === undefined) {
    return (
      <button type="button" onClick={action.onClick} className={className}>
        {content}
      </button>
    );
  }
  if (action.href.startsWith('tel:')) {
    return (
      <a href={action.href} onClick={action.onClick} className={className}>
        {content}
      </a>
    );
  }
  return (
    <Link href={action.href} onClick={action.onClick} className={className}>
      {content}
    </Link>
  );
}
