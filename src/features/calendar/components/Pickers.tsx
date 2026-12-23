'use client';

import { addDays, formatDate, type DateKey, type Time } from '@/features/calendar/lib/dates';

const chip = (on: boolean) =>
  `min-h-16 flex-1 rounded-[16px] border-[2px] px-[12px] text-body font-bold transition-colors focus-ring ${
    on ? 'border-brand bg-brand-soft text-brand-ink' : 'border-transparent bg-soft text-ink'
  }`;

/** 날짜 고르기: 오늘·내일·모레 바로 고르기 + 달력 입력 */
export function DatePicker({ value, onChange, today }: { value: DateKey | null; onChange: (d: DateKey) => void; today: DateKey }) {
  const quick: [string, DateKey][] = [
    ['오늘', today],
    ['내일', addDays(today, 1)],
    ['모레', addDays(today, 2)],
  ];
  return (
    <div className="flex flex-col gap-[12px]">
      <div className="flex flex-wrap gap-[8px]">
        {quick.map(([label, key]) => (
          <button key={label} type="button" className={chip(value === key)} onClick={() => onChange(key)}>
            {label}
          </button>
        ))}
      </div>
      <label className="flex flex-col gap-[6px]">
        <span className="text-body-sm font-bold text-ink-soft">다른 날짜</span>
        <input
          type="date"
          className="field min-h-16 px-[14px]"
          min={today}
          value={value ?? ''}
          onChange={(e) => e.target.value && onChange(e.target.value)}
        />
      </label>
      {value ? <p className="text-script font-extrabold tracking-[-0.02em]">{formatDate(value)}</p> : null}
    </div>
  );
}

const HOURS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
const MINUTES = [0, 10, 20, 30, 40, 50];

/** 시간 고르기: 오전/오후 + 시 + 분 */
export function TimePicker({ value, onChange }: { value: Time | null; onChange: (t: Time) => void }) {
  const t = value ?? { hour: 10, minute: 0 };
  const pm = t.hour >= 12;
  const hour12 = t.hour % 12 || 12;
  const set = (isPm: boolean, h12: number, minute: number) => onChange({ hour: (h12 % 12) + (isPm ? 12 : 0), minute });

  return (
    <div className="flex flex-col gap-[12px]">
      <div className="flex gap-[8px]" role="radiogroup" aria-label="오전 오후">
        {[false, true].map((isPm) => (
          <button key={String(isPm)} type="button" role="radio" aria-checked={value !== null && pm === isPm} className={chip(value !== null && pm === isPm)} onClick={() => set(isPm, hour12, t.minute)}>
            {isPm ? '오후' : '오전'}
          </button>
        ))}
      </div>
      <div className="flex gap-[8px]">
        <label className="flex flex-1 flex-col gap-[6px]">
          <span className="text-body-sm font-bold text-ink-soft">시</span>
          <select className="field min-h-16 px-[14px]" value={hour12} onChange={(e) => set(pm, Number(e.target.value), t.minute)}>
            {HOURS.map((h) => (
              <option key={h} value={h}>
                {h}시
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-1 flex-col gap-[6px]">
          <span className="text-body-sm font-bold text-ink-soft">분</span>
          <select className="field min-h-16 px-[14px]" value={t.minute - (t.minute % 10)} onChange={(e) => set(pm, hour12, Number(e.target.value))}>
            {MINUTES.map((m) => (
              <option key={m} value={m}>
                {m === 0 ? '정각' : `${m}분`}
              </option>
            ))}
          </select>
        </label>
      </div>
    </div>
  );
}

export function TitleInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex flex-col gap-[6px]">
      <span className="text-body-sm font-bold text-ink-soft">할 일</span>
      <input className="field min-h-16 px-[16px]" value={value} maxLength={60} placeholder="예) 치과" onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
