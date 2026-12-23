import type { ReactNode } from 'react';
import Link from 'next/link';

export type BigButtonVariant = 'primary' | 'secondary' | 'call';

type CommonProps = {
  children: ReactNode;
  /** 버튼 아래 작은 설명. 누르면 무슨 일이 생기는지 알려준다. */
  description?: ReactNode;
  variant?: BigButtonVariant;
  icon?: ReactNode;
  /** 오른쪽 끝에 붙일 것(화살표 등) */
  trailing?: ReactNode;
  className?: string;
};

type AsButton = CommonProps & { href?: undefined; onClick: () => void };
type AsLink = CommonProps & { href: string; onClick?: () => void };

export type BigButtonProps = AsButton | AsLink;

const VARIANT: Record<BigButtonVariant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-dark',
  secondary: 'bg-soft text-ink hover:bg-soft-press',
  call: 'bg-call text-white hover:bg-call-dark',
};

export const bigButtonClass = (variant: BigButtonVariant = 'primary', className = '') =>
  [
    'flex w-full min-h-16 items-center gap-[14px] rounded-[18px] px-[18px] py-[15px] text-left',
    'pressable focus-ring',
    VARIANT[variant],
    className,
  ].join(' ');

export function BigButton(props: BigButtonProps) {
  const { children, description, variant = 'primary', icon, trailing, className } = props;

  const content = (
    <>
      {icon}
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-button font-bold leading-snug tracking-[-0.02em]">{children}</span>
        {description ? (
          <span className={`mt-[2px] text-body-sm leading-snug ${variant === 'secondary' ? 'text-ink-soft' : 'text-white/85'}`}>
            {description}
          </span>
        ) : null}
      </span>
      {trailing}
    </>
  );

  if (props.href !== undefined && props.href.startsWith('tel:')) {
    return (
      <a href={props.href} onClick={props.onClick} className={bigButtonClass(variant, className)}>
        {content}
      </a>
    );
  }

  if (props.href !== undefined) {
    return (
      <Link href={props.href} onClick={props.onClick} className={bigButtonClass(variant, className)}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={props.onClick} className={bigButtonClass(variant, className)}>
      {content}
    </button>
  );
}
