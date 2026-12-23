'use client';

import { useRouter } from 'next/navigation';
import { Tile } from '@/components/ui/Tile';
import { CalendarIcon, MagnifierIcon, MailIcon, PillIcon, ShieldIcon, SmileIcon } from '@/components/ui/icons';
import { ChildCallButton } from '@/features/family/components/ChildCallButton';
import { TopicIcon } from '@/features/guide/components/TopicIcon';
import { AVAILABLE_TOPICS } from '@/features/guide/lib/topics';
import { useGuideProgress } from '@/features/guide/queries/useGuideProgress';

/** 도움 고르기: 할 수 있는 일 전부 (PLAN 5-2) */
export function HelpMenu() {
  const guide = useGuideProgress();
  const router = useRouter();

  return (
    // 글자를 키우면 한 줄에 하나씩
    <div className="stagger grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] gap-[12px]">
      {AVAILABLE_TOPICS.map((topic) => (
        <Tile
          key={topic.id}
          tone={topic.tone}
          icon={<TopicIcon name={topic.icon} className="size-[26px]" />}
          title={topic.name}
          description={topic.homeDescription}
          onClick={() => {
            guide.start(topic.id);
            router.push(`/guide/${topic.id}`);
          }}
        />
      ))}
      <Tile href="/calendar" tone="violet" icon={<CalendarIcon className="size-[26px]" />} title="달력" description="일정 적고 보기" />
      <Tile href="/medicine" tone="green" icon={<PillIcon className="size-[26px]" />} title="약 먹기" description="드셨는지 보기" />
      <Tile href="/explain" tone="amber" icon={<MailIcon className="size-[26px]" />} title="우편물·문자" description="무슨 내용인지 보기" />
      <Tile href="/scam-call" tone="red" icon={<ShieldIcon className="size-[26px]" />} title="수상한 전화" description="어떻게 할지 보기" />
      <Tile href="/magnifier" tone="blue" icon={<MagnifierIcon className="size-[26px]" />} title="돋보기" description="작은 글씨 크게" />
      <ChildCallButton variant="tile" />
      <Tile href="/checkin" tone="rose" icon={<SmileIcon className="size-[26px]" />} title="안부 보내기" description="잘 지낸다고 문자" />
    </div>
  );
}
