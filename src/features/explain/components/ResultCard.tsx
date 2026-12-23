import type { ReactNode } from 'react';
import { StopIcon, WarnIcon } from '@/components/ui/icons';
import type { LetterResult, MessageResult } from '@/features/explain/types';

/** 색만으로 위험을 표시하지 않는다: 아이콘 + 글자 + 색 */
export function VerdictBanner({ verdict }: { verdict: MessageResult['verdict'] }) {
  if (verdict === 'danger') {
    return (
      <div role="alert" className="rise flex items-center gap-[12px] notice-danger p-[18px]">
        <StopIcon className="size-[44px] shrink-0" />
        <p className="text-question font-extrabold leading-tight">누르지 마세요</p>
      </div>
    );
  }
  return (
    <div role="alert" className="rise flex items-center gap-[12px] notice-warn p-[18px]">
      <WarnIcon className="size-[44px] shrink-0" />
      <p className="text-question font-extrabold leading-tight">확인이 필요해요</p>
    </div>
  );
}

function Row({ label, children, strong }: { label: string; children: ReactNode; strong?: boolean }) {
  return (
    <div className={`flex flex-col gap-1 border-t-[2px] border-ink/10 py-[12px] first:border-t-0 first:pt-0 ${strong ? 'text-brand-ink' : ''}`}>
      <dt className="text-body-sm font-bold text-ink-soft">{label}</dt>
      <dd className={`text-body ${strong ? 'font-extrabold' : 'font-bold'}`}>{children}</dd>
    </div>
  );
}

const UNREADABLE = '잘 안 보여요';

/** 우편물 결과: 무엇인지 / 얼마인지 / 언제까지인지 / 지금 할 일 하나 */
export function LetterCard({ result }: { result: LetterResult }) {
  return (
    <dl className="card p-[18px]">
      <Row label="무슨 종이인지">{result.summary}</Row>
      <Row label="얼마인지">{result.amount ?? <span className="text-ink-soft">{UNREADABLE}</span>}</Row>
      <Row label="언제까지인지">{result.dueDate ?? <span className="text-ink-soft">{UNREADABLE}</span>}</Row>
      <Row label="지금 할 일" strong>
        {result.nextAction}
      </Row>
    </dl>
  );
}

export function letterSpeech(result: LetterResult): string {
  return [
    result.summary,
    `얼마인지: ${result.amount ?? UNREADABLE}.`,
    `언제까지인지: ${result.dueDate ?? UNREADABLE}.`,
    `지금 할 일: ${result.nextAction}`,
  ].join(' ');
}
