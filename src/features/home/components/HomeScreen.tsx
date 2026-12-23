'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BigButton } from '@/components/ui/BigButton';
import { Tile } from '@/components/ui/Tile';
import { CalendarIcon, ChevronIcon, MailIcon, MicIcon, ShieldIcon, SmileIcon, WarnIcon } from '@/components/ui/icons';
import { formatDate, timeToMinutes } from '@/features/calendar/lib/dates';
import { nowTime, todayKey } from '@/features/calendar/lib/now';
import { occurrencesOn } from '@/features/calendar/lib/occurrences';
import { timeLabel } from '@/features/calendar/lib/text';
import { useCalendar } from '@/features/calendar/queries/useCalendar';
import { useMessage } from '@/features/dialect/hooks/useMessage';
import { ChildCallButton } from '@/features/family/components/ChildCallButton';
import { getTopic } from '@/features/guide/lib/topics';
import { useGuideProgress } from '@/features/guide/queries/useGuideProgress';
import { MedicineCard } from '@/features/medicine/components/MedicineCard';
import { useSettings } from '@/features/settings/queries/useSettings';

/** 말하기 버튼 아래 예시 말. 앱을 열 때 하나 고르고, 화면이 떠 있는 동안은 바꾸지 않는다. */
const EXAMPLES = ['연금 얼마 나와?', '화요일 10시에 치과 가', '이상한 문자가 왔어', '오늘 뭐 있어?', '건강보험료 얼마야?', '딸한테 전화해줘'];
let pickedExample: string | null = null;
function exampleForThisLoad() {
  pickedExample ??= EXAMPLES[Math.floor(Math.random() * EXAMPLES.length)];
  return pickedExample;
}

/** "나중에요"는 이번에 앱을 쓰는 동안만 기억한다. 하던 일은 지우지 않는다. */
const RESUME_LATER_KEY = 'hanassik.resumeLater';
function resumeDismissed(): boolean {
  try {
    return sessionStorage.getItem(RESUME_LATER_KEY) === '1';
  } catch {
    return false;
  }
}

const smallLink =
  'inline-flex min-h-16 items-center rounded-full px-[14px] text-body-sm font-semibold text-ink-faint underline decoration-ink/20 decoration-2 underline-offset-[6px] hover:text-ink focus-ring';

export function HomeScreen() {
  const { firstRun } = useSettings();
  const { progress } = useGuideProgress();
  const { events } = useCalendar();
  const router = useRouter();
  const t = useMessage();
  const [example] = useState(exampleForThisLoad);
  const [later, setLater] = useState(resumeDismissed);

  // 첫 실행이면 말투부터 고른다.
  useEffect(() => {
    if (firstRun) router.replace('/welcome');
  }, [firstRun, router]);
  if (firstRun) return null;

  // 막 시작만 했거나 이미 끝난 일은 이어서 하자고 묻지 않는다.
  const resumable = progress && progress.step !== 'confirm' && progress.step !== 'done' ? progress : null;
  const resumeTopic = resumable && !later ? getTopic(resumable.topic) : null;

  // 오늘 남은 일정 중 가장 가까운 것 하나 (시간 없는 일정은 시간 있는 것 다음)
  const today = todayKey();
  const now = timeToMinutes(nowTime());
  const next = occurrencesOn(events, today).find((o) => !o.event.time || timeToMinutes(o.event.time) >= now);

  return (
    <div className="stagger flex flex-1 flex-col gap-[20px]">
      <Link
        href="/calendar"
        className="-mx-[4px] flex min-h-16 items-center gap-[12px] rounded-[18px] px-[4px] py-[6px] hover:bg-soft pressable focus-ring"
        aria-label={`${formatDate(today)}${next ? `, ${timeLabel(next.event.time)} ${next.event.title}` : ''}. 달력 보기`}
      >
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="text-body-sm font-bold text-ink-faint">{formatDate(today)}</span>
          {next ? (
            <span className="text-body font-bold leading-snug">
              <span className="text-brand-ink">{timeLabel(next.event.time)}</span> {next.event.title}
            </span>
          ) : null}
        </span>
        <span className="flex shrink-0 items-center gap-[4px] text-body-sm font-bold text-ink-soft">
          <CalendarIcon className="size-[22px]" />
          달력 보기
        </span>
      </Link>

      <MedicineCard />

      {resumable && resumeTopic ? (
        <div className="flex flex-col gap-[14px] rounded-[24px] bg-brand-soft p-[20px]" data-testid="resume">
          <h1 className="text-question font-extrabold leading-tight tracking-[-0.03em]">하시던 {resumeTopic.name} 전화, 이어서 할까요?</h1>
          <div className="flex flex-col gap-[10px]">
            <BigButton href={`/guide/${resumeTopic.id}`}>네</BigButton>
            <BigButton
              variant="secondary"
              className="bg-white! hover:bg-soft!"
              onClick={() => {
                try {
                  sessionStorage.setItem(RESUME_LATER_KEY, '1');
                } catch {}
                setLater(true);
              }}
            >
              나중에요
            </BigButton>
          </div>
        </div>
      ) : (
        <h1 className="text-hero font-extrabold leading-tight tracking-[-0.035em]">{t('homeTitle')}</h1>
      )}

      <div className="flex flex-col gap-[12px]">
        <Link
          href="/talk"
          className="relative flex min-h-16 items-center gap-[16px] overflow-hidden rounded-[26px] bg-gradient-to-br from-brand-light to-brand px-[20px] py-[30px] text-white shadow-[0_14px_30px_-14px_rgb(201_76_8/0.7)] pressable-soft focus-ring"
        >
          {/* 장식용 동그라미 */}
          <span aria-hidden="true" className="float-slow pointer-events-none absolute -top-[46px] -right-[34px] size-[150px] rounded-full bg-white/15" />
          <span aria-hidden="true" className="float-slower pointer-events-none absolute -right-[12px] -bottom-[56px] size-[120px] rounded-full bg-white/10" />
          {/* 빛이 5초마다 한 번 스치고 지나간다 */}
          <span aria-hidden="true" className="sheen pointer-events-none absolute inset-0" />
          <span className="relative chip size-[64px] bg-white text-brand">
            <MicIcon className="size-[32px]" />
          </span>
          <span className="relative flex min-w-0 flex-1 flex-col">
            <span className="text-[2rem] font-extrabold leading-tight tracking-[-0.03em]">말하기</span>
            <span className="text-body-sm font-bold leading-snug text-white" data-testid="example">
              “{example}”
            </span>
          </span>
        </Link>

        <BigButton
          href="/explain"
          variant="secondary"
          icon={
            <span className="chip size-[56px] bg-white text-warn">
              <MailIcon className="size-[30px]" />
            </span>
          }
          trailing={<ChevronIcon className="size-[24px] shrink-0 text-ink-faint" />}
          description="우편물 · 문자"
          className="py-[20px]"
        >
          <span className="text-[1.6rem] font-extrabold tracking-[-0.03em]">보여주기</span>
        </BigButton>
      </div>

      {/* 글자를 키우면 한 줄에 하나씩 */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] gap-[12px]">
        <ChildCallButton variant="tile" />
        <Tile href="/checkin" tone="rose" icon={<SmileIcon className="size-[26px]" />} title="안부 보내기" description="잘 지낸다고 문자" />
        <Tile href="/emergency" tone="red" icon={<WarnIcon className="size-[26px]" />} title="이미 눌렀어요" description="이상한 문자·링크" />
        <Tile href="/scam-call" tone="red" icon={<ShieldIcon className="size-[26px]" />} title="수상한 전화" description="지금 통화 중이면" />
      </div>

      <div className="mt-auto flex flex-wrap items-center justify-center pt-[16px]">
        <Link href="/help" className={smallLink}>
          뭘 할 수 있어요?
        </Link>
        <span aria-hidden="true" className="text-ink-faint">
          ·
        </span>
        <Link href="/settings" className={smallLink}>
          자녀용 설정
        </Link>
      </div>
    </div>
  );
}
