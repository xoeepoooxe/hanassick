'use client';

import { ReplayButton } from '@/components/screen/ReplayButton';
import { BigButton } from '@/components/ui/BigButton';
import { CheckIcon, PillIcon } from '@/components/ui/icons';
import { formatTime } from '@/features/calendar/lib/dates';
import { josa, timeLabel } from '@/features/calendar/lib/text';
import { useMedicine } from '@/features/medicine/queries/useMedicine';
import type { MedicineItem } from '@/features/medicine/types';
import { useRemember } from '@/features/voice/hooks/useRemember';
import { useAutoSpeak } from '@/features/voice/hooks/useSpeak';

export function takenLine(item: MedicineItem): string {
  return `${item.occ.event.title}, ${item.taken ? `${formatTime(item.taken.at)}에 드셨어요` : '아직 안 드셨어요'}`;
}

/** 오늘 먹을 약: 먹었는지 보고, "먹었어요"를 누른다. (아까 먹었나? 할 때) */
export function MedicineScreen() {
  const { items, markTaken, undo } = useMedicine();
  const done = items.filter((i) => i.taken).length;

  const question =
    items.length === 0
      ? '오늘 드실 약이 달력에 없어요.'
      : done === items.length
        ? '오늘 약은 다 드셨어요.'
        : `오늘 약 ${items.length}개 중 ${done}개 드셨어요.`;
  const speech = [question, ...items.map(takenLine)].join(' ');
  useAutoSpeak(speech);
  useRemember(speech);

  return (
    <section className="flex flex-1 flex-col gap-[24px]" aria-labelledby="med-title">
      <div className="flex flex-col gap-[14px]">
        <p className="text-body-sm font-bold text-brand-ink">약 먹기</p>
        <h1 id="med-title" className="text-question font-extrabold leading-tight tracking-[-0.03em]">
          {question}
        </h1>
        <ReplayButton text={speech} />
      </div>

      {items.length === 0 ? (
        <>
          <p className="tint p-[16px] text-body">
            달력에 <strong>“매일 아침 8시 혈압약”</strong>처럼 적어두시면, 여기서 드셨는지 확인할 수 있어요.
          </p>
          <div className="mt-auto flex flex-col gap-[12px]">
            <BigButton href={`/calendar?q=${encodeURIComponent('매일 아침 8시 혈압약 적어줘')}`}>약 먹는 시간 적기</BigButton>
            <BigButton variant="secondary" href="/">
              처음으로
            </BigButton>
          </div>
        </>
      ) : (
        <ul className="flex flex-col gap-[12px]">
          {items.map((item) => (
            <li
              key={item.occ.event.id}
              className={`flex flex-col gap-[12px] rounded-[20px] p-[18px] transition-colors duration-500 ${item.taken ? 'bg-call-soft' : 'bg-soft'}`}
            >
              <div className="flex items-center gap-[14px]">
                <span key={item.taken ? 'taken' : 'not'} className={`chip size-[48px] ${item.taken ? 'pop bg-call text-white' : 'bg-white text-call'}`}>
                  {item.taken ? <CheckIcon className="size-[26px]" /> : <PillIcon className="size-[26px]" />}
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-body-sm font-bold text-ink-soft">{timeLabel(item.occ.event.time)}</span>
                  <span className="text-button font-bold leading-snug">{item.occ.event.title}</span>
                  {item.taken ? (
                    <span className="rise text-body font-bold text-call-dark">{formatTime(item.taken.at)}에 드셨어요</span>
                  ) : null}
                </span>
              </div>
              {item.taken ? (
                <button
                  type="button"
                  onClick={() => undo(item)}
                  className="min-h-16 self-start rounded-full px-[10px] text-body-sm font-bold text-ink-soft underline underline-offset-4 focus-ring"
                >
                  잘못 눌렀어요
                </button>
              ) : (
                <BigButton variant="call" onClick={() => markTaken(item)}>{josa(item.occ.event.title, '을', '를')} 먹었어요</BigButton>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
