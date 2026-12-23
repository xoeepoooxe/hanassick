'use client';

import { useState } from 'react';
import { StepScreen } from '@/components/screen/StepScreen';
import { BigButton } from '@/components/ui/BigButton';
import { SuccessMark } from '@/components/ui/SuccessMark';
import { InfoIcon } from '@/components/ui/icons';
import { DatePicker, TimePicker, TitleInput } from '@/features/calendar/components/Pickers';
import { formatDate, type DateKey, type Time } from '@/features/calendar/lib/dates';
import { isPast, todayKey } from '@/features/calendar/lib/now';
import { AMPM_LABEL, resolveAmPm, type ParsedSchedule, type ParsedTime } from '@/features/calendar/lib/parse';
import { describe, josa, timeLabel } from '@/features/calendar/lib/text';
import { useCalendar } from '@/features/calendar/queries/useCalendar';
import { newEventId, type CalendarEvent, type Occurrence } from '@/features/calendar/types';

const LABEL = '달력';
type Scope = 'once' | 'all';
type Field = 'date' | 'time' | 'title';

function Done({ title, body, onShowList, extra }: { title: string; body?: string; onShowList: () => void; extra?: React.ReactNode }) {
  return (
    <StepScreen
      label={LABEL}
      icon={
<SuccessMark />
      }
      question={title}
      speechExtra={body}
      answers={[
        <BigButton key="list" onClick={onShowList}>
          달력 보기
        </BigButton>,
        <BigButton key="home" variant="secondary" href="/">
          처음으로
        </BigButton>,
      ]}
    >
      {body ? <p className="text-body text-ink-soft">{body}</p> : null}
      {extra}
    </StepScreen>
  );
}

function ScopeQuestion({ verb, occ, onPick }: { verb: '바꿀' | '지울'; occ: Occurrence; onPick: (s: Scope) => void }) {
  return (
    <StepScreen
      label={LABEL}
      lead={`${describe(occ.date, occ.event.time, occ.event.title)}.`}
      question={`이번만 ${verb}까요, 앞으로 다 ${verb}까요?`}
      answers={[
        <BigButton key="once" onClick={() => onPick('once')}>
          이번만
        </BigButton>,
        <BigButton key="all" variant="secondary" onClick={() => onPick('all')}>
          앞으로 다
        </BigButton>,
      ]}
    />
  );
}

/** 바꾸기 (PLAN.md 5-8) */
export function ChangeFlow({ occ, parsed, onShowList }: { occ: Occurrence; parsed: ParsedSchedule | null; onShowList: () => void }) {
  const { events, setEvents } = useCalendar();
  const today = todayKey();
  const e = occ.event;
  const repeating = e.repeat !== 'none';

  const [scope, setScope] = useState<Scope | null>(repeating ? null : 'all');
  const [newDate, setNewDate] = useState<DateKey>(parsed?.date ?? occ.date);
  const [newTime, setNewTime] = useState<Time | null>(parsed?.time?.kind === 'exact' ? parsed.time.time : e.time);
  const [ampm, setAmpm] = useState<Extract<ParsedTime, { kind: 'needAmPm' }> | null>(parsed?.time?.kind === 'needAmPm' ? parsed.time : null);
  const [newTitle, setNewTitle] = useState(e.title);
  const changedByVoice = Boolean(parsed?.date || parsed?.time);
  const [field, setField] = useState<Field | null>(null);
  const [chosen, setChosen] = useState(changedByVoice);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 고르는 중인 값
  const [dateInput, setDateInput] = useState<DateKey | null>(newDate);
  const [timeInput, setTimeInput] = useState<Time | null>(newTime);
  const [titleInput, setTitleInput] = useState(newTitle);

  const notice = (
    <p className="notice-info flex items-start gap-[10px] p-[16px] text-body">
      <InfoIcon className="mt-[4px] size-[24px] shrink-0 text-brand-ink" />
      달력만 바뀌어요. 실제 병원 예약은 바뀌지 않아요.
    </p>
  );
  const errorBox = error ? (
    <p role="alert" className="rise text-body font-bold text-danger">
      {error}
    </p>
  ) : null;

  if (done) {
    return <Done title="바꿨어요." body="달력만 바뀌었어요. 실제 병원 예약은 바뀌지 않아요." onShowList={onShowList} />;
  }

  if (!scope) return <ScopeQuestion verb="바꿀" occ={occ} onPick={setScope} />;

  if (ampm) {
    const other = ampm.guess === 'am' ? 'pm' : 'am';
    const pick = (a: typeof other) => {
      setNewTime(resolveAmPm(ampm, a));
      setAmpm(null);
    };
    return (
      <StepScreen
        label={LABEL}
        question={`${AMPM_LABEL[ampm.guess]} ${ampm.hour12}시${ampm.minute ? ` ${ampm.minute}분` : ''}인가요?`}
        answers={[
          <BigButton key="y" onClick={() => pick(ampm.guess)}>{`네, ${AMPM_LABEL[ampm.guess]}이에요`}</BigButton>,
          <BigButton key="n" variant="secondary" onClick={() => pick(other)}>{`${AMPM_LABEL[other]}예요`}</BigButton>,
        ]}
      />
    );
  }

  if (!chosen && !field) {
    return (
      <StepScreen
        label={LABEL}
        lead={`${describe(occ.date, e.time, e.title)}.`}
        question="어느 것을 바꿀까요?"
        answers={[
          <div key="fields" className="flex flex-col gap-[12px]">
            <BigButton variant="secondary" description={formatDate(occ.date)} onClick={() => setField('date')}>
              날짜
            </BigButton>
            <BigButton variant="secondary" description={timeLabel(e.time)} onClick={() => setField('time')}>
              시간
            </BigButton>
            <BigButton variant="secondary" description={e.title} onClick={() => setField('title')}>
              할 일
            </BigButton>
          </div>,
        ]}
      >
        {notice}
      </StepScreen>
    );
  }

  if (field) {
    const finish = () => {
      setError(null);
      if (field === 'date') {
        if (!dateInput) return setError('날짜를 골라주세요.');
        if (dateInput < today) return setError('지난 날짜예요. 오늘이나 그 뒤로 골라주세요.');
        setNewDate(dateInput);
      }
      if (field === 'time') {
        if (!timeInput) return setError('오전인지 오후인지 먼저 눌러주세요.');
        setNewTime(timeInput);
      }
      if (field === 'title') {
        if (!titleInput.trim()) return setError('아직 적은 글이 없어요.');
        setNewTitle(titleInput.trim());
      }
      setField(null);
      setChosen(true);
    };
    return (
      <StepScreen
        label={LABEL}
        question={field === 'date' ? '며칠로 바꿀까요?' : field === 'time' ? '몇 시로 바꿀까요?' : '뭐라고 바꿀까요?'}
        answers={[
          <BigButton key="ok" onClick={finish}>
            다 골랐어요
          </BigButton>,
          field === 'time' ? (
            <BigButton
              key="none"
              variant="secondary"
              onClick={() => {
                setNewTime(null);
                setField(null);
                setChosen(true);
              }}
            >
              시간은 몰라요
            </BigButton>
          ) : (
            <BigButton key="back" variant="secondary" onClick={() => setField(null)}>
              그만할게요
            </BigButton>
          ),
        ]}
      >
        {field === 'date' ? <DatePicker value={dateInput} onChange={setDateInput} today={today} /> : null}
        {field === 'time' ? <TimePicker value={timeInput} onChange={setTimeInput} /> : null}
        {field === 'title' ? <TitleInput value={titleInput} onChange={setTitleInput} /> : null}
        {errorBox}
      </StepScreen>
    );
  }

  const past = isPast(newDate, newTime);
  const apply = () => {
    let next: CalendarEvent[];
    if (repeating && scope === 'once') {
      next = events.map((x) => (x.id === e.id ? { ...x, exceptions: [...x.exceptions, occ.date] } : x));
      next.push({ id: newEventId(), title: newTitle, date: newDate, time: newTime, repeat: 'none', exceptions: [], amount: e.amount });
    } else {
      next = events.map((x) => (x.id === e.id ? { ...x, title: newTitle, date: newDate, time: newTime } : x));
    }
    setEvents(next);
    setDone(true);
  };

  return (
    <StepScreen
      label={LABEL}
      lead={`${describe(newDate, newTime, newTitle)}.`}
      question={past ? '지난 날짜예요. 다시 골라주세요.' : `${josa(e.title, '을', '를')} 이렇게 바꿀까요?`}
      speechExtra="달력만 바뀌어요. 실제 병원 예약은 바뀌지 않아요."
      answers={
        past
          ? [
              <BigButton key="re" onClick={() => setField('date')}>
                날짜 다시 고르기
              </BigButton>,
            ]
          : [
              <BigButton key="y" onClick={apply}>
                네, 바꿔주세요
              </BigButton>,
              <BigButton key="n" variant="secondary" onClick={onShowList}>
                아니에요
              </BigButton>,
            ]
      }
    >
      <p className="tint p-[16px] text-body text-ink-soft">
        <span className="font-bold text-ink">지금: </span>
        {describe(occ.date, e.time, e.title)}
      </p>
      {notice}
    </StepScreen>
  );
}

/** 지우기. 지운 뒤 "되돌리기"를 다음 화면으로 갈 때까지 보여준다. */
export function DeleteFlow({ occ, onShowList }: { occ: Occurrence; onShowList: () => void }) {
  const { events, setEvents } = useCalendar();
  const e = occ.event;
  const repeating = e.repeat !== 'none';
  const [scope, setScope] = useState<Scope | null>(repeating ? null : 'all');
  const [before, setBefore] = useState<CalendarEvent[] | null>(null);
  const [undone, setUndone] = useState(false);

  if (before) {
    return (
      <Done
        title={undone ? '되돌렸어요.' : '지웠어요.'}
        onShowList={onShowList}
        extra={
          undone ? null : (
            <BigButton
              variant="secondary"
              onClick={() => {
                setEvents(before);
                setUndone(true);
              }}
            >
              되돌리기
            </BigButton>
          )
        }
      />
    );
  }

  if (!scope) return <ScopeQuestion verb="지울" occ={occ} onPick={setScope} />;

  const summary = describe(occ.date, e.time, e.title);
  return (
    <StepScreen
      label={LABEL}
      lead={`${summary}.`}
      question={scope === 'once' ? '이번 것만 지울까요?' : repeating ? '앞으로 다 지울까요?' : '이 일정을 지울까요?'}
      answers={[
        <BigButton
          key="y"
          onClick={() => {
            setBefore(events);
            setEvents(
              scope === 'once'
                ? events.map((x) => (x.id === e.id ? { ...x, exceptions: [...x.exceptions, occ.date] } : x))
                : events.filter((x) => x.id !== e.id),
            );
          }}
        >
          네, 지워주세요
        </BigButton>,
        <BigButton key="n" variant="secondary" onClick={onShowList}>
          아니에요
        </BigButton>,
      ]}
    />
  );
}
