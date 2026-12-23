'use client';

import { Suspense, useEffect, type ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Logo } from '@/components/layout/Logo';
import { DialectIcon, HomeIcon } from '@/components/ui/icons';
import { useSettings } from '@/features/settings/queries/useSettings';
import { stopSpeaking } from '@/features/voice/hooks/useSpeak';

const headerButton =
  'flex min-h-16 items-center gap-[6px] rounded-full bg-soft px-[16px] text-body-sm font-bold text-ink hover:bg-soft-press pressable focus-ring';

/** 화면 위 버튼: 말투(언제든 바꾸기), 처음으로(홈이 아닐 때) */
function HeaderActions() {
  const pathname = usePathname();
  const { firstRun } = useSettings();

  // 화면이 바뀌면 읽던 소리를 멈춘다.
  useEffect(() => stopSpeaking(), [pathname]);

  const isHome = pathname === '/';
  const showDialect = pathname !== '/welcome' && pathname !== '/emergency';
  // 첫 실행 말투 선택에서는 홈으로 가도 다시 이 화면이 나오므로 숨긴다
  const showHome = !isHome && !(pathname === '/welcome' && firstRun);
  return (
    <div className="flex flex-wrap items-center gap-[8px]">
      {showDialect ? (
        <Link
          href="/welcome?change=1"
          aria-label="말투 바꾸기"
          title="말투 바꾸기"
          className="chip size-16 text-ink-faint transition-colors hover:bg-soft hover:text-ink focus-ring"
        >
          <DialectIcon className="size-[30px]" />
        </Link>
      ) : null}
      {showHome ? (
        <Link href="/" className={headerButton}>
          <HomeIcon className="size-[22px]" />
          처음으로
        </Link>
      ) : null}
    </div>
  );
}

/** 로고. 홈이 아닌 화면에서는 버튼 자리를 위해 글자 없이 마크만 */
function Brand({ compact }: { compact: boolean }) {
  return (
    <Link href="/" className="rounded-xl focus-ring" aria-label="하나씩 처음 화면">
      <Logo compact={compact} />
    </Link>
  );
}

function BrandForPath() {
  const pathname = usePathname();
  return <Brand compact={pathname !== '/'} />;
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-xl flex-col px-[18px] pb-[40px]">
      <header className="flex min-h-[84px] flex-wrap items-center justify-between gap-[10px] py-[12px]">
        <Suspense fallback={<Brand compact={false} />}>
          <BrandForPath />
        </Suspense>
        <Suspense fallback={null}>
          <HeaderActions />
        </Suspense>
      </header>
      <main className="flex flex-1 flex-col pt-[4px]">{children}</main>
    </div>
  );
}
