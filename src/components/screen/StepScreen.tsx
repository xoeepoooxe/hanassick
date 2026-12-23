'use client';

import type { ReactNode } from 'react';
import { ReplayButton } from '@/components/screen/ReplayButton';
import { InfoIcon, QuestionIcon } from '@/components/ui/icons';
import { ChildCallButton } from '@/features/family/components/ChildCallButton';
import { COMMON_COPY } from '@/features/guide/lib/copy';
import { useRemember } from '@/features/voice/hooks/useRemember';
import { useAutoSpeak } from '@/features/voice/hooks/useSpeak';

export type StepScreenProps = {
  /** 화면 위 작은 제목. 예) "연금 알아보기" */
  label?: string;
  /** 지금 몇 번째 단계인지 */
  progress?: { current: number; total: number };
  /** 질문 위에 둘 큰 그림(완료 표시 등) */
  icon?: ReactNode;
  /** 질문 위에 먼저 보여줄 말. 예) "잘못하신 거 아니에요." */
  lead?: string;
  /** 한 화면에 질문은 하나만 */
  question: string;
  /** 질문 아래 본문(할 말, 미리 알림 등) */
  children?: ReactNode;
  /** 질문 다음에 이어서 읽어줄 말. 화면에 글로 보이는 말만 넣는다. */
  speechExtra?: string;
  /** 답 버튼은 2개까지 */
  answers: [ReactNode] | [ReactNode, ReactNode];
  /** "잘 모르겠어요". 없으면 버튼을 그리지 않는다. */
  unsure?: {
    count: number;
    easier: string;
    onUnsure: () => void;
  };
};

function Progress({ current, total }: { current: number; total: number }) {
  return (
    <div className="flex items-center gap-[10px]" aria-label={`${total}단계 중 ${current}단계`}>
      <div className="flex gap-[5px]" aria-hidden="true">
        {Array.from({ length: total }, (_, i) => (
          <span key={i} className={`h-[8px] rounded-full transition-all ${i < current ? 'w-[22px] bg-brand' : 'w-[8px] bg-soft-press'}`} />
        ))}
      </div>
      <span className="text-body-sm font-bold tabular-nums text-ink-faint" aria-hidden="true">
        {current}/{total}
      </span>
    </div>
  );
}

export function StepScreen({ label, progress, icon, lead, question, speechExtra, children, answers, unsure }: StepScreenProps) {
  const speech = [lead, question, speechExtra].filter(Boolean).join(' ');
  useAutoSpeak(speech);
  // 말하기 화면은 "방금 그거 다시"에 쓰지 않는다.
  useRemember(speech, label === '말하기');

  return (
    // 질문이 바뀌면(다음 단계) 새로 그려서, 질문 → 본문 → 버튼이 차례로 떠오르게 한다.
    <section key={question} className="stagger flex flex-1 flex-col gap-[24px]" aria-labelledby="step-question">
      <div className="flex flex-col gap-[14px]">
        {label || progress ? (
          <div className="flex flex-wrap items-center justify-between gap-[8px]">
            {label ? (
              <p className="text-body-sm font-bold text-brand-ink">{label}</p>
            ) : (
              <span />
            )}
            {progress ? <Progress {...progress} /> : null}
          </div>
        ) : null}
        {icon}
        {lead ? <p className="text-question font-extrabold leading-tight tracking-[-0.03em] text-brand-ink">{lead}</p> : null}
        <h1 id="step-question" tabIndex={-1} className="text-question font-extrabold leading-[1.3] tracking-[-0.03em] outline-none">
          {question}
        </h1>
        <ReplayButton text={speech} />
      </div>

      {children ? <div className="flex flex-col gap-[14px]">{children}</div> : null}

      <div className="mt-auto flex flex-col gap-[12px] pt-[4px]" data-testid="answers">
        {answers.filter(Boolean).map((answer, i) => (
          <div key={i}>{answer}</div>
        ))}
      </div>

      {unsure ? (
        <div className="flex flex-col gap-[14px]">
          {unsure.count >= 1 ? (
            <div role="status" className="rise notice-info p-[18px]">
              <p className="flex items-center gap-[8px] text-body font-bold text-brand-ink">
                <InfoIcon className="size-[24px] shrink-0" />
                {COMMON_COPY.easierTitle}
              </p>
              <p className="mt-[8px] text-body">{unsure.easier}</p>
            </div>
          ) : null}

          {unsure.count >= 2 ? (
            <div className="flex flex-col gap-[12px] rounded-[20px] border-[2px] border-line p-[18px]" data-testid="ask-child">
              <div>
                <p className="text-body font-bold">{COMMON_COPY.askChildTitle}</p>
                <p className="text-body-sm text-ink-soft">{COMMON_COPY.askChildBody}</p>
              </div>
              <ChildCallButton variant="secondary" />
            </div>
          ) : null}

          <button
            type="button"
            onClick={unsure.onUnsure}
            className="mx-auto inline-flex min-h-16 items-center gap-[8px] rounded-full px-[20px] text-body font-bold text-ink-faint transition-colors hover:bg-soft focus-ring"
          >
            <QuestionIcon className="size-[24px]" />
            {COMMON_COPY.unsure}
          </button>
        </div>
      ) : null}
    </section>
  );
}
