'use client';

import { useState } from 'react';
import Link from 'next/link';
import { CheckIcon, ChevronIcon, PillIcon } from '@/components/ui/icons';
import { formatTime } from '@/features/calendar/lib/dates';
import { nowTime } from '@/features/calendar/lib/now';
import { timeLabel } from '@/features/calendar/lib/text';
import { dueMedicine } from '@/features/medicine/lib/medicine';
import { useMedicine } from '@/features/medicine/queries/useMedicine';

const btn = 'min-h-16 rounded-[16px] px-[12px] text-button font-bold pressable focus-ring';

/**
 * 홈의 약 카드.
 * - 먹을 때가 된 약이 있으면 "오전 8시 혈압약, 드셨어요?" → 먹었어요 / 아직이요
 * - 아니면 오늘 약을 몇 개 먹었는지 한 줄 (누르면 약 먹기 화면)
 * - 오늘 약이 없으면 보이지 않는다.
 */
export function MedicineCard() {
  const { items, markTaken, skipped, skip } = useMedicine();
  // 방금 "먹었어요"를 눌렀으면 체크가 톡 튀어나온다.
  const [justTaken, setJustTaken] = useState(false);
  if (items.length === 0) return null;

  const due = dueMedicine(items, nowTime(), skipped);
  if (due) {
    const label = `${timeLabel(due.occ.event.time)} ${due.occ.event.title}`;
    return (
      <div key={due.occ.event.id} className="rise flex flex-col gap-[12px] rounded-[22px] bg-call-soft p-[18px]" data-testid="medicine-card">
        <p className="flex items-center gap-[10px] text-button font-extrabold leading-snug">
          <PillIcon className="size-[26px] shrink-0 text-call" />
          <span>{label}, 드셨어요?</span>
        </p>
        <div className="grid grid-cols-2 gap-[10px]">
          <button type="button" className={`${btn} bg-call text-white`} onClick={() => {
              markTaken(due);
              setJustTaken(true);
            }}
          >
            먹었어요
          </button>
          <button
            type="button"
            className={`${btn} bg-white text-ink`}
            onClick={() => {
              skip(due);
            }}
          >
            아직이요
          </button>
        </div>
      </div>
    );
  }

  const taken = items.filter((i) => i.taken);
  const last = taken.at(-1);
  return (
    <Link
      href="/medicine"
      data-testid="medicine-card"
      className={`flex min-h-16 items-center gap-[12px] rounded-[20px] bg-call-soft px-[16px] py-[12px] pressable focus-ring ${justTaken ? 'rise' : ''}`}
    >
      <span className={`chip size-[40px] bg-call text-white ${justTaken ? 'pop' : ''}`}>
        {taken.length ? <CheckIcon className="size-[22px]" /> : <PillIcon className="size-[22px]" />}
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-body font-bold leading-snug">
          오늘 약 {items.length}개 중 {taken.length}개 드셨어요
        </span>
        {last?.taken ? (
          <span className="text-body-sm text-ink-soft">
            {last.occ.event.title} {formatTime(last.taken.at)}에 드셨어요
          </span>
        ) : null}
      </span>
      <ChevronIcon className="size-[22px] shrink-0 text-ink-faint" />
    </Link>
  );
}
