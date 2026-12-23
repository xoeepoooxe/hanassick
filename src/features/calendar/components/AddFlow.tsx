'use client';

import { useState } from 'react';
import { StepScreen } from '@/components/screen/StepScreen';
import { BigButton } from '@/components/ui/BigButton';
import { SuccessMark } from '@/components/ui/SuccessMark';
import { WarnIcon } from '@/components/ui/icons';
import { DatePicker, TimePicker, TitleInput } from '@/features/calendar/components/Pickers';
import { formatDate, formatTime, type DateKey, type Time } from '@/features/calendar/lib/dates';
import { isPast, todayKey } from '@/features/calendar/lib/now';
import { findConflict } from '@/features/calendar/lib/occurrences';
import { AMPM_LABEL, resolveAmPm, type ParsedSchedule, type ParsedTime } from '@/features/calendar/lib/parse';
import { describe, josa, repeatLabel, timeLabel } from '@/features/calendar/lib/text';
import { useCalendar } from '@/features/calendar/queries/useCalendar';
import { newEventId, type Repeat } from '@/features/calendar/types';
import { useMessage } from '@/features/dialect/hooks/useMessage';

const LABEL = '달력';

type TimeState =
  | { kind: 'unset' }
  | { kind: 'none' } // 시간은 몰라요 → 하루 종일
  | { kind: 'set'; time: Time }
  | { kind: 'ampm'; t: Extract<ParsedTime, { kind: 'needAmPm' }> };

type Draft = {
  title: string | null;
  date: DateKey | null;
  time: TimeState;
  repeat: Repeat;
  lunar: boolean;
};

function fromParsed(p: ParsedSchedule | null): Draft {
  if (!p) return { title: null, date: null, time: { kind: 'unset' }, repeat: 'none', lunar: false };
  return {
    title: p.title,
    // 음력 날짜는 양력으로 바꾸지 못하므로 비운다
    date: p.lunar ? null : p.date,
    time: !p.time ? { kind: 'unset' } : p.time.kind === 'exact' ? { kind: 'set', time: p.time.time } : { kind: 'ampm', t: p.time },
    repeat: p.repeat,
    lunar: p.lunar,
  };
}

const finalTime = (t: TimeState): Time | null => (t.kind === 'set' ? t.time : null);

/**
 * 말로 적은 일정을 확인하고 저장한다. (PLAN.md 5-8 적기)
 * 빠졌거나 애매한 것만 하나씩 묻고, 저장 전에 월·일·요일·오전오후를 모두 보여준다.
 */
export function AddFlow({ parsed, heard, onShowList }: { parsed: ParsedSchedule | null; heard?: string; onShowList: () => void }) {
  const t = useMessage();
  const { events, add } = useCalendar();
  const today = todayKey();
  const [draft, setDraft] = useState<Draft>(() => fromParsed(parsed));
  const [lunarAck, setLunarAck] = useState(false);
  const [saved, setSaved] = useState(false);
  const [fixing, setFixing] = useState(false);
  // 고르는 중인 값 (다 골랐어요를 누르기 전)
  const [titleInput, setTitleInput] = useState(draft.title ?? '');
  const [dateInput, setDateInput] = useState<DateKey | null>(null);
  const [timeInput, setTimeInput] = useState<Time | null>(null);
  const [inputError, setInputError] = useState<string | null>(null);

  const update = (patch: Partial<Draft>) => {
    setInputError(null);
    setDraft((d) => ({ ...d, ...patch }));
  };

  const heardBox = heard ? (
    <p className="tint p-[16px] text-body">
      <span className="font-bold">들은 말: </span>“{heard}”
    </p>
  ) : null;
  const error = inputError ? (
    <p role="alert" className="rise text-body font-bold text-danger">
      {inputError}
    </p>
  ) : null;

  if (saved && draft.date) {
    return (
      <StepScreen
        label={LABEL}
        icon={
<SuccessMark />
        }
        question="적었어요."
        speechExtra="아직 미리 알려드리지는 못해요. 앱을 열면 보여드릴게요."
        answers={[
          <BigButton key="list" onClick={onShowList}>
            달력 보기
          </BigButton>,
          <BigButton key="home" variant="secondary" href="/">
            처음으로
          </BigButton>,
        ]}
      >
        <p className="card p-[18px] text-script font-extrabold tracking-[-0.02em]">{describe(draft.date, finalTime(draft.time), draft.title ?? '')}</p>
        <p className="text-body text-ink-soft">아직 미리 알려드리지는 못해요. 앱을 열면 보여드릴게요.</p>
      </StepScreen>
    );
  }

  // 1. 음력
  if (draft.lunar && !lunarAck) {
    return (
      <StepScreen
        label={LABEL}
        question="지금은 양력 날짜로만 적을 수 있어요."
        speechExtra="양력 날짜를 골라주세요."
        answers={[
          <BigButton key="ok" onClick={() => setLunarAck(true)}>
            알겠어요
          </BigButton>,
        ]}
      >
        {heardBox}
      </StepScreen>
    );
  }

  // 2. 할 일
  if (!draft.title) {
    return (
      <StepScreen
        label={LABEL}
        question="무슨 일인가요?"
        answers={[
          <BigButton
            key="ok"
            onClick={() => {
              if (!titleInput.trim()) return setInputError('아직 적은 글이 없어요.');
              update({ title: titleInput.trim() });
            }}
          >
            다 적었어요
          </BigButton>,
        ]}
      >
        {heardBox}
        <TitleInput value={titleInput} onChange={setTitleInput} />
        {error}
      </StepScreen>
    );
  }

  // 3. 날짜 (없거나 지난 날짜)
  const pastDate = draft.date !== null && draft.date < today;
  if (!draft.date || pastDate) {
    return (
      <StepScreen
        label={LABEL}
        lead={pastDate ? '지난 날짜예요.' : undefined}
        question={pastDate ? '날짜를 다시 골라주세요.' : `${draft.title}, 며칠인가요?`}
        answers={[
          <BigButton
            key="ok"
            onClick={() => {
              if (!dateInput) return setInputError('날짜를 골라주세요.');
              if (dateInput < today) return setInputError('지난 날짜예요. 오늘이나 그 뒤로 골라주세요.');
              update({ date: dateInput });
            }}
          >
            다 골랐어요
          </BigButton>,
        ]}
      >
        {heardBox}
        <DatePicker value={dateInput} onChange={setDateInput} today={today} />
        {error}
      </StepScreen>
    );
  }

  // 4. 시간
  if (draft.time.kind === 'unset') {
    return (
      <StepScreen
        label={LABEL}
        question={`${draft.title}, 몇 시인가요?`}
        answers={[
          <BigButton
            key="ok"
            onClick={() => {
              if (!timeInput) return setInputError('오전인지 오후인지 먼저 눌러주세요.');
              update({ time: { kind: 'set', time: timeInput } });
            }}
          >
            다 골랐어요
          </BigButton>,
          <BigButton key="none" variant="secondary" onClick={() => update({ time: { kind: 'none' } })}>
            시간은 몰라요
          </BigButton>,
        ]}
      >
        <TimePicker value={timeInput} onChange={setTimeInput} />
        {error}
      </StepScreen>
    );
  }

  // 5. 오전·오후
  if (draft.time.kind === 'ampm') {
    const amp = draft.time.t;
    const other = amp.guess === 'am' ? 'pm' : 'am';
    const hourText = `${amp.hour12}시${amp.minute ? ` ${amp.minute}분` : ''}`;
    return (
      <StepScreen
        label={LABEL}
        question={`${AMPM_LABEL[amp.guess]} ${hourText}인가요?`}
        answers={[
          <BigButton key="y" onClick={() => update({ time: { kind: 'set', time: resolveAmPm(amp, amp.guess) } })}>
            {`네, ${AMPM_LABEL[amp.guess]}이에요`}
          </BigButton>,
          <BigButton key="n" variant="secondary" onClick={() => update({ time: { kind: 'set', time: resolveAmPm(amp, other) } })}>
            {`${AMPM_LABEL[other]}예요`}
          </BigButton>,
        ]}
      >
        {heardBox}
      </StepScreen>
    );
  }

  const time = finalTime(draft.time);

  // 6. 오늘인데 이미 지난 시간
  if (isPast(draft.date, time)) {
    return (
      <StepScreen
        label={LABEL}
        lead="이미 지난 시간이에요."
        question="시간을 다시 골라주세요."
        answers={[
          <BigButton
            key="ok"
            onClick={() => {
              if (!timeInput) return setInputError('오전인지 오후인지 먼저 눌러주세요.');
              update({ time: { kind: 'set', time: timeInput } });
            }}
          >
            다 골랐어요
          </BigButton>,
          <BigButton key="date" variant="secondary" onClick={() => update({ date: null })}>
            다른 날로 할래요
          </BigButton>,
        ]}
      >
        <TimePicker value={timeInput} onChange={setTimeInput} />
        {error}
      </StepScreen>
    );
  }

  // 7. 고칠 것 고르기 (달력은 버튼 수 예외 화면)
  if (fixing) {
    const fix = (patch: Partial<Draft>, prefill?: () => void) => {
      prefill?.();
      setFixing(false);
      update(patch);
    };
    return (
      <StepScreen
        label={LABEL}
        question="어느 것을 고칠까요?"
        answers={[
          <div key="fields" className="flex flex-col gap-[12px]">
            <BigButton variant="secondary" description={formatDate(draft.date)} onClick={() => fix({ date: null }, () => setDateInput(draft.date))}>
              날짜
            </BigButton>
            <BigButton variant="secondary" description={timeLabel(time)} onClick={() => fix({ time: { kind: 'unset' } }, () => setTimeInput(time))}>
              시간
            </BigButton>
            <BigButton variant="secondary" description={draft.title} onClick={() => fix({ title: null }, () => setTitleInput(draft.title ?? ''))}>
              할 일
            </BigButton>
          </div>,
        ]}
      />
    );
  }

  // 8. 확인
  const conflict = findConflict(events, draft.date, time);
  const summary = describe(draft.date, time, draft.title);
  const repeat = repeatLabel(draft.repeat, draft.date);
  return (
    <StepScreen
      label={LABEL}
      lead={`${summary}.`}
      question={t('calendarConfirm')}
      speechExtra={[repeat, conflict ? `같은 시간에 ${josa(conflict.event.title, '이', '가')} 있어요.` : null].filter(Boolean).join(' ')}
      answers={[
        <BigButton
          key="save"
          onClick={() => {
            add({ id: newEventId(), title: draft.title!, date: draft.date!, time, repeat: draft.repeat, exceptions: [], amount: null });
            setSaved(true);
          }}
        >
          네, 적어주세요
        </BigButton>,
        <BigButton key="fix" variant="secondary" onClick={() => setFixing(true)}>
          고칠래요
        </BigButton>,
      ]}
    >
      <dl className="card flex flex-col gap-[10px] p-[18px]">
        <Row label="날짜">{formatDate(draft.date)}</Row>
        <Row label="시간">{time ? formatTime(time) : '시간 없이 (하루 종일)'}</Row>
        <Row label="할 일">{draft.title}</Row>
        {repeat ? <Row label="되풀이">{repeat}</Row> : null}
      </dl>
      {conflict ? (
        <p className="notice-warn flex items-start gap-[10px] p-[16px] text-body font-bold">
          <WarnIcon className="mt-[4px] size-[26px] shrink-0" />
          같은 시간에 {josa(`“${conflict.event.title}”`, '이', '가')} 있어요.
        </p>
      ) : null}
    </StepScreen>
  );
}

export function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-baseline justify-between gap-x-[12px]">
      <dt className="text-body-sm font-bold text-ink-faint">{label}</dt>
      <dd className="text-body font-bold">{children}</dd>
    </div>
  );
}
