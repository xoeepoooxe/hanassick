'use client';

import { useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { StepScreen, type StepScreenProps } from '@/components/screen/StepScreen';
import { BigButton } from '@/components/ui/BigButton';
import { CallButton } from '@/components/ui/CallButton';
import { SuccessMark } from '@/components/ui/SuccessMark';
import { useMessage } from '@/features/dialect/hooks/useMessage';
import { ChildCallButton } from '@/features/family/components/ChildCallButton';
import { STEP_COPY } from '@/features/guide/lib/copy';
import type { GuideEvent } from '@/features/guide/lib/machine';
import { getTopic } from '@/features/guide/lib/topics';
import { useGuideProgress } from '@/features/guide/queries/useGuideProgress';
import type { Topic, StepId } from '@/features/guide/types';

/** 화면 위 단계 표시. 기다림·실패는 앞 단계와 같은 칸으로 본다. */
const STEP_NUMBER: Record<StepId, number> = { confirm: 1, prepare: 2, wait: 2, call: 3, check: 4, failed: 4, done: 4 };
const TOTAL_STEPS = 4;

export function GuideFlow({ topic }: { topic: Topic }) {
  const guide = useGuideProgress();
  const router = useRouter();
  const t = useMessage();
  const content = getTopic(topic);
  const progress = guide.progressFor(topic);
  const { step, unsureCount } = progress;

  // 단계가 바뀌면 질문으로 초점을 옮긴다(화면 낭독기·키보드 사용자를 위해).
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    window.scrollTo({ top: 0 });
    document.getElementById('step-question')?.focus();
  }, [step]);

  if (!content) return null;

  const send = (event: GuideEvent) => guide.send(topic, event);
  const unsure = (easier: string): StepScreenProps['unsure'] => ({
    count: unsureCount,
    easier,
    onUnsure: () => send('unsure'),
  });
  const label = content.label;
  const progressBar = { current: STEP_NUMBER[step], total: TOTAL_STEPS };

  switch (step) {
    case 'confirm':
      return (
        <StepScreen
          label={label}
          progress={progressBar}
          question={content.confirm.question}
          answers={[
            <BigButton key="y" onClick={() => send('yes')}>{STEP_COPY.confirm.yes}</BigButton>,
            <BigButton
              key="n"
              variant="secondary"
              onClick={() => {
                send('no');
                router.push('/');
              }}
            >
              {STEP_COPY.confirm.no}
            </BigButton>,
          ]}
          unsure={unsure(content.confirm.easier)}
        />
      );

    case 'prepare':
      return (
        <StepScreen
          label={label}
          progress={progressBar}
          question={t('prepareQuestion')}
          answers={[
            <BigButton key="y" onClick={() => send('yes')}>{STEP_COPY.prepare.yes}</BigButton>,
            <BigButton key="n" variant="secondary" onClick={() => send('no')}>{STEP_COPY.prepare.no}</BigButton>,
          ]}
          unsure={unsure(STEP_COPY.prepare.easier)}
        />
      );

    case 'wait':
      return (
        <StepScreen
          label={label}
          progress={progressBar}
          question={t('waitQuestion')}
          speechExtra={STEP_COPY.wait.body}
          answers={[<BigButton key="y" onClick={() => send('yes')}>{STEP_COPY.wait.yes}</BigButton>]}
          unsure={unsure(STEP_COPY.wait.easier)}
        >
          <p className="text-body text-ink-soft">{STEP_COPY.wait.body}</p>
        </StepScreen>
      );

    case 'call':
      return (
        <StepScreen
          label={label}
          progress={progressBar}
          question={t('callQuestion')}
          speechExtra={`${content.call.script}. ${STEP_COPY.call.notice}`}
          answers={[
            <CallButton key="y" to={content.org} phone={content.phone} onCall={() => send('yes')} />,
            <BigButton key="n" variant="secondary" onClick={() => send('no')}>{STEP_COPY.call.no}</BigButton>,
          ]}
          unsure={unsure(content.call.easier)}
        >
          <figure className="rounded-[20px] bg-brand-soft p-[20px]">
            <figcaption className="text-body-sm font-bold text-brand-ink">{STEP_COPY.call.scriptLabel}</figcaption>
            <blockquote className="mt-[6px] text-script font-extrabold leading-snug tracking-[-0.02em]">“{content.call.script}”</blockquote>
          </figure>
          <p className="px-[4px] text-body text-ink-soft">
            <span className="font-bold text-ink">미리 알려드려요. </span>
            {STEP_COPY.call.notice}
          </p>
        </StepScreen>
      );

    case 'check':
      return (
        <StepScreen
          label={label}
          progress={progressBar}
          question={t('checkQuestion')}
          answers={[
            <BigButton key="y" onClick={() => send('yes')}>{STEP_COPY.check.yes}</BigButton>,
            <BigButton key="n" variant="secondary" onClick={() => send('no')}>{STEP_COPY.check.no}</BigButton>,
          ]}
          unsure={unsure(STEP_COPY.check.easier)}
        />
      );

    case 'failed':
      return (
        <StepScreen
          label={label}
          progress={progressBar}
          lead={t('failedLead')}
          question={t('failedQuestion')}
          speechExtra={STEP_COPY.failed.body}
          answers={[
            <BigButton key="y" onClick={() => send('yes')}>{STEP_COPY.failed.yes}</BigButton>,
            <ChildCallButton key="c" variant="secondary" />,
          ]}
          unsure={unsure(STEP_COPY.failed.easier)}
        >
          <p className="text-body text-ink-soft">{STEP_COPY.failed.body}</p>
        </StepScreen>
      );

    case 'done':
      return (
        <StepScreen
          label={label}
          icon={
<SuccessMark />
          }
          question={t('doneQuestion')}
          speechExtra={STEP_COPY.done.body}
          answers={[
            <BigButton key="h" href="/" onClick={guide.clear}>
              {STEP_COPY.done.yes}
            </BigButton>,
          ]}
        >
          <p className="text-body text-ink-soft">{STEP_COPY.done.body}</p>
        </StepScreen>
      );
  }
}
