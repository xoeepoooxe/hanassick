'use client';

import { ReplayButton } from '@/components/screen/ReplayButton';
import { BigButton } from '@/components/ui/BigButton';
import { ChildCallList } from '@/features/family/components/ChildCallButton';
import { useChildren } from '@/features/family/queries/useChildren';
import { useAutoSpeak } from '@/features/voice/hooks/useSpeak';

export function CallChildScreen() {
  const none = useChildren().length === 0;
  const question = none ? '자녀 번호가 아직 없어요.' : '누구에게 전화할까요?';
  useAutoSpeak(question);

  return (
    <section className="flex flex-1 flex-col gap-[24px]" aria-labelledby="call-child-title">
      <div className="flex flex-col gap-[14px]">
        <p className="text-body-sm font-bold text-brand-ink">자녀에게 전화</p>
        <h1 id="call-child-title" className="text-question font-extrabold leading-tight tracking-[-0.03em]">
          {question}
        </h1>
        <ReplayButton text={question} />
      </div>
      {none ? <BigButton href="/settings?need=child">번호 넣으러 가기</BigButton> : <ChildCallList />}
    </section>
  );
}
