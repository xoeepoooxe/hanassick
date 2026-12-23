'use client';

import { BigButton } from '@/components/ui/BigButton';
import { CallButton } from '@/components/ui/CallButton';
import { Tile } from '@/components/ui/Tile';
import { PhoneIcon } from '@/components/ui/icons';
import { telHref } from '@/features/family/lib/children';
import { useChildren } from '@/features/family/queries/useChildren';

type Variant = 'call' | 'secondary' | 'tile';

/**
 * 자녀에게 전화.
 * - 번호가 없으면 자녀용 설정 화면으로 안내한다.
 * - 한 명이면 바로 걸고, 여럿이면 고르는 화면(/call-child)으로 간다.
 */
export function ChildCallButton({ variant = 'call' }: { variant?: Variant }) {
  const children = useChildren();
  const only = children.length === 1 ? children[0] : null;
  const href = children.length === 0 ? '/settings?need=child' : only ? telHref(only.phone) : '/call-child';
  const description =
    children.length === 0 ? '번호 넣기' : only ? `${only.name}에게 걸려요` : `${children.length}명 중 고르기`;

  if (variant === 'tile') {
    return <Tile href={href} tone="rose" icon={<PhoneIcon className="size-[26px]" />} title="자녀에게 전화" description={description} />;
  }

  const icon = (
    <span className="chip size-[44px] bg-white text-rose">
      <PhoneIcon className="size-[24px]" />
    </span>
  );

  if (children.length === 0) {
    return (
      <BigButton href={href} variant="secondary" icon={icon} description="자녀 번호가 아직 없어요. 누르면 번호 넣는 화면으로 가요.">
        자녀에게 전화
      </BigButton>
    );
  }
  if (variant === 'secondary' || !only) {
    return (
      <BigButton href={href} variant="secondary" icon={icon} description={only ? `${only.name}에게 전화가 걸려요` : description}>
        자녀에게 전화
      </BigButton>
    );
  }
  return <CallButton to={only.name} phone={only.phone} label="자녀에게 전화" />;
}

/** 자녀마다 전화 버튼 하나씩 */
export function ChildCallList({ only }: { only?: { name: string; phone: string }[] }) {
  const saved = useChildren();
  const list = only ?? saved;
  return (
    <div className="flex flex-col gap-[12px]">
      {list.map((c) => (
        <CallButton key={`${c.name}-${c.phone}`} to={c.name} phone={c.phone} label={`${c.name}에게 전화`} />
      ))}
    </div>
  );
}
