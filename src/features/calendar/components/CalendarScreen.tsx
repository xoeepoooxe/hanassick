'use client';

import { useEffect, useMemo, useState } from 'react';
import { ReplayButton } from '@/components/screen/ReplayButton';
import { StepScreen } from '@/components/screen/StepScreen';
import { BigButton } from '@/components/ui/BigButton';
import { ChevronIcon, MicIcon } from '@/components/ui/icons';
import { AddFlow, Row } from '@/features/calendar/components/AddFlow';
import { ChangeFlow, DeleteFlow } from '@/features/calendar/components/ChangeFlow';
import { addDays, formatDate, fromKey, relativeDayLabel, toKey, type DateKey } from '@/features/calendar/lib/dates';
import { todayKey } from '@/features/calendar/lib/now';
import { findByTitle, monthGrid, occurrencesBetween, occurrencesOn } from '@/features/calendar/lib/occurrences';
import { parseSchedule, scheduleCommand, type ParsedSchedule } from '@/features/calendar/lib/parse';
import { describe, josa, repeatLabel, timeLabel } from '@/features/calendar/lib/text';
import { useCalendar } from '@/features/calendar/queries/useCalendar';
import type { Occurrence } from '@/features/calendar/types';
import { useAutoSpeak } from '@/features/voice/hooks/useSpeak';

type View =
  /** toggled: 목록 ↔ 한 달 보기를 눌러서 왔으면 위 탭이 미끄러진다 */
  | { name: 'list'; toggled?: boolean }
  | { name: 'month'; year: number; month: number; selected: DateKey; dir?: 1 | -1; toggled?: boolean }
  | { name: 'detail'; occ: Occurrence }
  | { name: 'add'; parsed: ParsedSchedule | null; heard?: string }
  | { name: 'change'; occ: Occurrence; parsed: ParsedSchedule | null }
  | { name: 'delete'; occ: Occurrence }
  | { name: 'pick'; title: string; action: 'change' | 'delete' | 'query'; parsed: ParsedSchedule; heard: string; matches: Occurrence[] }
  | { name: 'notFound'; title: string; heard: string }
  | { name: 'answer'; heard: string; occs: Occurrence[]; date: DateKey | null };

const LABEL = '달력';

/** 말로 한 부탁을 첫 화면으로 바꾼다. */
function viewForCommand(text: string, events: ReturnType<typeof useCalendar>['events'], today: DateKey): View {
  const cmd = scheduleCommand(text);
  const parsed = parseSchedule(text, today);
  if (cmd === 'add') return { name: 'add', parsed, heard: text };

  if (cmd === 'query' && !parsed.title) {
    const date = parsed.date ?? today;
    return { name: 'answer', heard: text, occs: occurrencesOn(events, date), date };
  }
  if (!parsed.title) return { name: 'list' };

  const matches = findByTitle(events, parsed.title, today);
  if (matches.length === 0) return { name: 'notFound', title: parsed.title, heard: text };
  if (cmd === 'query') return { name: 'answer', heard: text, occs: matches, date: null };
  if (matches.length > 1) return { name: 'pick', title: parsed.title, action: cmd, parsed, heard: text, matches };
  return cmd === 'change' ? { name: 'change', occ: matches[0], parsed } : { name: 'delete', occ: matches[0] };
}

export function CalendarScreen({ initialQuery }: { initialQuery: string | null }) {
  const { events } = useCalendar();
  const today = todayKey();
  const [view, setView] = useState<View>(() => (initialQuery ? viewForCommand(initialQuery, events, today) : { name: 'list' }));
  const showList = () => setView({ name: 'list' });

  switch (view.name) {
    case 'add':
      return <AddFlow parsed={view.parsed} heard={view.heard} onShowList={showList} />;
    case 'change':
      return <ChangeFlow occ={view.occ} parsed={view.parsed} onShowList={showList} />;
    case 'delete':
      return <DeleteFlow occ={view.occ} onShowList={showList} />;
    case 'detail':
      return <Detail occ={view.occ} onChange={() => setView({ name: 'change', occ: view.occ, parsed: null })} onDelete={() => setView({ name: 'delete', occ: view.occ })} />;
    case 'pick':
      return (
        <StepScreen
          label={LABEL}
          question={`어느 ${view.title} 일정인가요?`}
          answers={[
            <div key="list" className="flex flex-col gap-[12px]">
              {view.matches.map((o) => (
                <OccurrenceRow
                  key={`${o.event.id}-${o.date}`}
                  occ={o}
                  today={today}
                  withDate
                  onClick={() =>
                    setView(
                      view.action === 'change'
                        ? { name: 'change', occ: o, parsed: view.parsed }
                        : view.action === 'delete'
                          ? { name: 'delete', occ: o }
                          : { name: 'detail', occ: o },
                    )
                  }
                />
              ))}
            </div>,
          ]}
        />
      );
    case 'notFound':
      return (
        <StepScreen
          label={LABEL}
          question={`적힌 ${josa(view.title, '이', '가')} 없어요.`}
          answers={[
            <BigButton key="list" onClick={showList}>
              달력 보기
            </BigButton>,
            <BigButton key="talk" variant="secondary" href="/talk" icon={<MicIcon className="size-[26px] shrink-0" />}>
              다시 말할게요
            </BigButton>,
          ]}
        >
          <Heard text={view.heard} />
        </StepScreen>
      );
    case 'answer':
      return <Answer view={view} today={today} onShowList={showList} onOpen={(occ) => setView({ name: 'detail', occ })} />;
    case 'month':
      return <Month view={view} setView={setView} today={today} />;
    case 'list':
      return <List today={today} setView={setView} toggled={view.toggled} />;
  }
}

function Heard({ text }: { text: string }) {
  return (
    <p className="tint p-[16px] text-body">
      <span className="font-bold">들은 말: </span>“{text}”
    </p>
  );
}

function OccurrenceRow({ occ, today, withDate, onClick }: { occ: Occurrence; today: DateKey; withDate?: boolean; onClick: () => void }) {
  const rel = relativeDayLabel(occ.date, today);
  const rep = repeatLabel(occ.event.repeat, occ.event.date);
  return (
    <button
      type="button"
      onClick={onClick}
      className="card flex min-h-16 w-full items-center gap-[14px] px-[18px] py-[14px] text-left hover:bg-soft-press pressable focus-ring"
    >
      <span className="flex min-w-0 flex-1 flex-col">
        {withDate ? (
          <span className="text-body-sm font-bold text-ink-faint">
            {rel ? `${rel} · ` : ''}
            {formatDate(occ.date)}
          </span>
        ) : null}
        <span className="text-body-sm font-bold text-brand-ink">{timeLabel(occ.event.time)}</span>
        <span className="text-button font-bold leading-snug tracking-[-0.02em]">{occ.event.title}</span>
        {rep ? <span className="text-body-sm text-ink-soft">{rep}</span> : null}
      </span>
      <ChevronIcon className="size-[22px] shrink-0 text-ink-faint" />
    </button>
  );
}

function ViewToggle({
  active,
  onList,
  onMonth,
  slideIn = false,
}: {
  active: 'list' | 'month';
  onList: () => void;
  onMonth: () => void;
  slideIn?: boolean;
}) {
  // 화면이 새로 그려지므로, 눌러서 왔으면 반대쪽에서 출발해 미끄러지게 한다.
  const [shown, setShown] = useState<'list' | 'month'>(slideIn ? (active === 'list' ? 'month' : 'list') : active);
  useEffect(() => {
    const id = requestAnimationFrame(() => setShown(active));
    return () => cancelAnimationFrame(id);
  }, [active]);
  const cls = (on: boolean) =>
    `relative z-10 min-h-16 flex-1 rounded-[14px] text-body font-bold transition-colors duration-300 focus-ring ${on ? 'text-ink' : 'text-ink-faint'}`;
  return (
    <div className="relative flex gap-[4px] rounded-[18px] bg-soft p-[4px]" role="tablist">
      {/* 고른 쪽으로 흰 바탕이 미끄러져 간다 */}
      <span
        aria-hidden="true"
        className="absolute top-[4px] bottom-[4px] left-[4px] w-[calc(50%-6px)] rounded-[14px] bg-white shadow-[0_1px_3px_rgb(0_0_0/0.12)] transition-transform duration-[420ms] ease-[var(--ease-spring)]"
        style={{ transform: shown === 'month' ? 'translateX(calc(100% + 4px))' : 'none' }}
      />
      <button type="button" role="tab" aria-selected={active === 'list'} className={cls(active === 'list')} onClick={onList}>
        목록
      </button>
      <button type="button" role="tab" aria-selected={active === 'month'} className={cls(active === 'month')} onClick={onMonth}>
        한 달 보기
      </button>
    </div>
  );
}

function AddButtons({ setView }: { setView: (v: View) => void }) {
  return (
    <div className="mt-auto flex flex-col gap-[12px] pt-[8px]">
      <BigButton href="/talk" icon={<MicIcon className="size-[28px] shrink-0" />} description="“다음 주 화요일 10시에 치과 가”">
        말로 적기
      </BigButton>
      <BigButton variant="secondary" onClick={() => setView({ name: 'add', parsed: null })}>
        화면에서 적기
      </BigButton>
    </div>
  );
}

function List({ today, setView, toggled }: { today: DateKey; setView: (v: View) => void; toggled?: boolean }) {
  const { events } = useCalendar();
  const groups = useMemo(() => {
    // 되풀이 일정은 다음 한 번만 보여준다(매일 약 먹기가 목록을 가득 채우지 않게). 전체는 한 달 보기에서.
    const seen = new Set<string>();
    const occs = occurrencesBetween(events, today, addDays(today, 90))
      .filter((o) => {
        if (o.event.repeat === 'none') return true;
        if (seen.has(o.event.id)) return false;
        seen.add(o.event.id);
        return true;
      })
      .slice(0, 30);
    const map = new Map<DateKey, Occurrence[]>();
    for (const o of occs) map.set(o.date, [...(map.get(o.date) ?? []), o]);
    return [...map.entries()];
  }, [events, today]);

  const todayCount = groups.find(([d]) => d === today)?.[1].length ?? 0;
  const speech = todayCount ? `오늘 일정은 ${todayCount}개예요.` : '오늘은 일정이 없어요.';
  useAutoSpeak(speech);

  const d = fromKey(today);
  return (
    <section className="flex flex-1 flex-col gap-[20px]" aria-labelledby="cal-title">
      <div className="flex flex-col gap-[10px]">
        <p className="text-body-sm font-bold text-brand-ink">{LABEL}</p>
        <h1 id="cal-title" className="text-question font-extrabold leading-tight tracking-[-0.03em]">
          다가오는 일정
        </h1>
        <ReplayButton text={speech} />
      </div>
      <ViewToggle
        active="list"
        slideIn={toggled}
        onList={() => {}}
        onMonth={() => setView({ name: 'month', year: d.getFullYear(), month: d.getMonth() + 1, selected: today, toggled: true })}
      />

      {groups.length === 0 ? (
        <p className="tint p-[20px] text-body text-ink-soft">적힌 일정이 없어요. 아래에서 적어보세요.</p>
      ) : (
        <div className="stagger flex flex-col gap-[20px]">
          {groups.map(([date, occs]) => {
            const rel = relativeDayLabel(date, today);
            return (
              <div key={date} className="flex flex-col gap-[10px]">
                <h2 className="text-title font-extrabold">
                  {rel ? <span className="text-brand-ink">{rel} · </span> : null}
                  {formatDate(date)}
                </h2>
                {occs.map((o) => (
                  <OccurrenceRow key={`${o.event.id}-${o.date}`} occ={o} today={today} onClick={() => setView({ name: 'detail', occ: o })} />
                ))}
              </div>
            );
          })}
        </div>
      )}

      <AddButtons setView={setView} />
    </section>
  );
}

function Month({ view, setView, today }: { view: Extract<View, { name: 'month' }>; setView: (v: View) => void; today: DateKey }) {
  const { events } = useCalendar();
  const cells = monthGrid(view.year, view.month);
  const first = cells.find(Boolean)!;
  const last = [...cells].reverse().find(Boolean)!;
  const occs = occurrencesBetween(events, first, last);
  const countOn = (d: DateKey) => occs.filter((o) => o.date === d).length;
  const selectedOccs = occurrencesOn(events, view.selected);

  const move = (delta: number) => {
    const d = new Date(view.year, view.month - 1 + delta, 1);
    setView({ name: 'month', year: d.getFullYear(), month: d.getMonth() + 1, selected: toKey(d), dir: delta > 0 ? 1 : -1 });
  };
  const navBtn = 'chip size-16 bg-soft text-ink hover:bg-soft-press pressable focus-ring';

  return (
    <section className="flex flex-1 flex-col gap-[18px]" aria-labelledby="cal-title">
      <div className="flex flex-col gap-[10px]">
        <p className="text-body-sm font-bold text-brand-ink">{LABEL}</p>
        <h1 id="cal-title" className="text-question font-extrabold leading-tight tracking-[-0.03em]">
          {view.year}년 {view.month}월
        </h1>
      </div>
      <ViewToggle active="month" slideIn={view.toggled} onList={() => setView({ name: 'list', toggled: true })} onMonth={() => {}} />

      <div className="flex items-center justify-between">
        <button type="button" className={navBtn} aria-label="이전 달" onClick={() => move(-1)}>
          <ChevronIcon className="size-[26px] rotate-180" />
        </button>
        <span className="text-title font-extrabold">{view.month}월</span>
        <button type="button" className={navBtn} aria-label="다음 달" onClick={() => move(1)}>
          <ChevronIcon className="size-[26px]" />
        </button>
      </div>

      <div
        key={`${view.year}-${view.month}`}
        className={`grid grid-cols-7 gap-[4px] text-center ${view.dir === 1 ? 'slide-from-right' : view.dir === -1 ? 'slide-from-left' : ''}`}
        role="grid" aria-label={`${view.year}년 ${view.month}월`}>
        {['일', '월', '화', '수', '목', '금', '토'].map((w, i) => (
          <div key={w} className={`py-[4px] text-body-sm font-bold ${i === 0 ? 'text-danger' : 'text-ink-faint'}`}>
            {w}
          </div>
        ))}
        {cells.map((key, i) =>
          key ? (
            <button
              key={key}
              type="button"
              onClick={() => setView({ ...view, selected: key })}
              aria-pressed={view.selected === key}
              aria-label={`${formatDate(key)}${countOn(key) ? `, 일정 ${countOn(key)}개` : ''}`}
              className={`flex min-h-16 flex-col items-center justify-center rounded-[14px] pressable focus-ring ${
                view.selected === key ? 'bg-brand text-white' : key === today ? 'bg-brand-soft text-brand-ink' : 'hover:bg-soft'
              }`}
            >
              <span className="text-body font-bold leading-none">{Number(key.slice(8))}</span>
              {countOn(key) ? (
                <span className={`mt-[4px] flex items-center gap-[2px] text-[0.8rem] font-bold leading-none ${view.selected === key ? 'text-white' : 'text-brand-ink'}`}>
                  <span className="size-[6px] rounded-full bg-current" aria-hidden="true" />
                  {countOn(key)}
                </span>
              ) : null}
            </button>
          ) : (
            <div key={`e${i}`} />
          ),
        )}
      </div>

      <div className="flex flex-col gap-[10px]">
        <h2 className="text-title font-extrabold">{formatDate(view.selected)}</h2>
        {selectedOccs.length === 0 ? (
          <p className="tint p-[16px] text-body text-ink-soft">이날은 일정이 없어요.</p>
        ) : (
          selectedOccs.map((o) => <OccurrenceRow key={o.event.id} occ={o} today={today} onClick={() => setView({ name: 'detail', occ: o })} />)
        )}
      </div>

      <AddButtons setView={setView} />
    </section>
  );
}

function Detail({ occ, onChange, onDelete }: { occ: Occurrence; onChange: () => void; onDelete: () => void }) {
  const e = occ.event;
  const rep = repeatLabel(e.repeat, e.date);
  return (
    <StepScreen
      label={LABEL}
      question={e.title}
      speechExtra={describe(occ.date, e.time, e.title)}
      answers={[
        <BigButton key="change" onClick={onChange}>
          바꾸기
        </BigButton>,
        <BigButton key="delete" variant="secondary" onClick={onDelete}>
          지우기
        </BigButton>,
      ]}
    >
      <dl className="card flex flex-col gap-[10px] p-[18px]">
        <Row label="날짜">{formatDate(occ.date)}</Row>
        <Row label="시간">{timeLabel(e.time)}</Row>
        {rep ? <Row label="되풀이">{rep}</Row> : null}
        {e.amount ? <Row label="금액">{e.amount}</Row> : null}
      </dl>
    </StepScreen>
  );
}

function Answer({
  view,
  today,
  onShowList,
  onOpen,
}: {
  view: Extract<View, { name: 'answer' }>;
  today: DateKey;
  onShowList: () => void;
  onOpen: (o: Occurrence) => void;
}) {
  const { occs, date } = view;
  let question: string;
  if (date) {
    const rel = relativeDayLabel(date, today) ?? formatDate(date);
    question = occs.length ? `${rel} 일정은 ${occs.length}개예요.` : `${rel}은 일정이 없어요.`;
  } else {
    const o = occs[0];
    question = `${josa(o.event.title, '은', '는')} ${formatDate(o.date)}${o.event.time ? ` ${timeLabel(o.event.time)}` : ''}이에요.`;
  }
  const extra = date ? occs.map((o) => `${timeLabel(o.event.time)} ${o.event.title}`).join('. ') : '';
  return (
    <StepScreen
      label={LABEL}
      question={question}
      speechExtra={extra}
      answers={[
        <BigButton key="list" onClick={onShowList}>
          달력 보기
        </BigButton>,
        <BigButton key="home" variant="secondary" href="/">
          처음으로
        </BigButton>,
      ]}
    >
      <Heard text={view.heard} />
      {occs.map((o) => (
        <OccurrenceRow key={`${o.event.id}-${o.date}`} occ={o} today={today} withDate={!date} onClick={() => onOpen(o)} />
      ))}
    </StepScreen>
  );
}
