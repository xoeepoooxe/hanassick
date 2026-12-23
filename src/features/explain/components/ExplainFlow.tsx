'use client';

import { useEffect, useRef, useState } from 'react';
import { StepScreen } from '@/components/screen/StepScreen';
import { BigButton } from '@/components/ui/BigButton';
import { SuccessMark } from '@/components/ui/SuccessMark';
import { CameraIcon, InfoIcon, TextIcon } from '@/components/ui/icons';
import { formatDate } from '@/features/calendar/lib/dates';
import { todayKey } from '@/features/calendar/lib/now';
import { useCalendar } from '@/features/calendar/queries/useCalendar';
import { newEventId } from '@/features/calendar/types';
import { useMessage } from '@/features/dialect/hooks/useMessage';
import { LetterCard, VerdictBanner, letterSpeech } from '@/features/explain/components/ResultCard';
import { parseDueDate } from '@/features/explain/lib/dueDate';
import { resizeToJpeg } from '@/features/explain/lib/image';
import { useExplain } from '@/features/explain/queries/useExplain';
import type { ExplainResult, ExplainInput, ExplainService, LetterResult } from '@/features/explain/types';
import { ChildCallButton } from '@/features/family/components/ChildCallButton';

type Phase =
  | { name: 'choose' }
  | { name: 'text' }
  | { name: 'consent'; input: ExplainInput }
  | { name: 'loading'; input: ExplainInput }
  | { name: 'result'; input: ExplainInput; result: ExplainResult }
  | { name: 'failed' }
  | { name: 'saveDue'; result: LetterResult; date: string }
  | { name: 'saved'; result: LetterResult; date: string };

const LABEL = '이거 뭐야?';
const FAIL_TEXT = '지금은 읽기가 어려워요.';
const FAIL_BODY = '누르지 말고 자녀에게 물어보세요.';
// TODO(백엔드 단계): 이용하는 AI 제공자의 보관 정책을 확인한 뒤 문구를 확정한다.
const CONSENT_PHOTO = '사진을 AI 회사로 보내 읽어요. 저희는 저장하지 않아요.';
const CONSENT_TEXT = '글을 AI 회사로 보내 읽어요. 저희는 저장하지 않아요.';

const textareaClass =
  'field min-h-[10rem] p-[14px]';

function MockNotice({ show }: { show: boolean }) {
  if (!show) return null;
  return (
    <p className="flex items-start gap-[8px] rounded-[16px] border-[1.5px] border-dashed border-ink/25 p-[12px] text-body-sm text-ink-soft">
      <InfoIcon className="mt-[4px] size-[22px] shrink-0" />
      체험판이에요. 아직 AI가 연결되지 않아 예시 결과를 보여드려요.
    </p>
  );
}

/**
 * 우편물·문자 읽기.
 * 사진, 문자 원문, 결과는 화면 상태에만 두고 저장하지 않는다.
 */
export function ExplainFlow({ service }: { service?: ExplainService }) {
  const { explain, isMock } = useExplain(service);
  const calendar = useCalendar();
  const t = useMessage();
  const [phase, setPhase] = useState<Phase>({ name: 'choose' });
  const [text, setText] = useState('');
  const [textError, setTextError] = useState<string | null>(null);
  const [unsure, setUnsure] = useState(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => () => abortRef.current?.abort(), []);

  const go = (next: Phase) => {
    setUnsure(0);
    setPhase(next);
  };

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const jpegDataUrl = await resizeToJpeg(file);
      go({ name: 'consent', input: { kind: 'photo', jpegDataUrl } });
    } catch {
      go({ name: 'failed' });
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const send = async (input: ExplainInput) => {
    const controller = new AbortController();
    abortRef.current = controller;
    go({ name: 'loading', input });
    try {
      const result = await explain(input, controller.signal);
      if (!controller.signal.aborted) go({ name: 'result', input, result });
    } catch {
      if (!controller.signal.aborted) go({ name: 'failed' });
    }
  };

  const restart = () => {
    abortRef.current?.abort();
    setText('');
    go({ name: 'choose' });
  };

  const pasteFromClipboard = async () => {
    try {
      const clip = await navigator.clipboard.readText();
      if (clip) {
        setText(clip);
        setTextError(null);
      } else setTextError('복사한 글이 없어요. 문자를 꾹 눌러 "복사"를 먼저 눌러주세요.');
    } catch {
      setTextError('여기서는 바로 붙여넣기가 안 돼요. 아래 칸을 꾹 누르고 "붙여넣기"를 눌러주세요.');
    }
  };

  switch (phase.name) {
    case 'choose':
      return (
        <StepScreen
          label={LABEL}
          question={t('explainAsk')}
          answers={[
            <BigButton key="photo" icon={<CameraIcon className="size-[30px] shrink-0" />} description="종이 우편물·고지서" onClick={() => fileRef.current?.click()}>
              사진 보여주기
            </BigButton>,
            <BigButton key="text" variant="secondary" icon={<TextIcon className="size-[30px] shrink-0" />} description="휴대폰에 온 문자" onClick={() => go({ name: 'text' })}>
              글 붙여넣기
            </BigButton>,
          ]}
          unsure={{
            count: unsure,
            easier: '종이로 온 건 "사진 보여주기"를 눌러 찍어주세요. 휴대폰 문자는 문자를 꾹 눌러 복사한 다음 "글 붙여넣기"를 누르세요.',
            onUnsure: () => setUnsure((n) => n + 1),
          }}
        >
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
            data-testid="photo-input"
            onChange={(e) => onFile(e.target.files?.[0])}
          />
        </StepScreen>
      );

    case 'text':
      return (
        <StepScreen
          label={LABEL}
          question="문자 내용을 넣어주세요."
          speechExtra="문자를 꾹 누르고 복사를 누른 다음, 붙여넣기 버튼을 누르세요."
          answers={[
            <BigButton key="paste" variant="secondary" onClick={pasteFromClipboard}>
              붙여넣기
            </BigButton>,
            <BigButton
              key="done"
              onClick={() => {
                if (!text.trim()) return setTextError('아직 넣은 글이 없어요.');
                go({ name: 'consent', input: { kind: 'text', text: text.trim() } });
              }}
            >
              다 넣었어요
            </BigButton>,
          ]}
        >
          <p className="text-body">
            문자를 <strong>꾹 누르고 “복사”</strong>를 누른 다음, <strong>“붙여넣기”</strong> 버튼을 누르세요.
          </p>
          <label className="flex flex-col gap-2">
            <span className="text-body-sm font-bold text-ink-soft">문자 내용</span>
            <textarea
              className={textareaClass}
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                setTextError(null);
              }}
            />
          </label>
          {textError ? (
            <p role="alert" className="rise text-body font-bold text-danger">
              {textError}
            </p>
          ) : null}
        </StepScreen>
      );

    case 'consent': {
      const { input } = phase;
      const consent = input.kind === 'photo' ? CONSENT_PHOTO : CONSENT_TEXT;
      return (
        <StepScreen
          label={LABEL}
          question="보내기 전에 알려드려요."
          speechExtra={consent}
          answers={[
            <BigButton key="send" onClick={() => send(input)}>
              보낼게요
            </BigButton>,
            <BigButton key="stop" variant="secondary" onClick={restart}>
              그만할게요
            </BigButton>,
          ]}
        >
          <p className="tint p-[16px] text-body font-bold">{consent}</p>
          {input.kind === 'photo' ? (
            // eslint-disable-next-line @next/next/no-img-element -- 메모리 안의 사진(data URL)
            <img src={input.jpegDataUrl} alt="보낼 사진" className="max-h-[50vh] w-full card object-contain" />
          ) : (
            <p className="line-clamp-4 card p-[18px] text-body-sm">{input.text}</p>
          )}
          <MockNotice show={isMock} />
        </StepScreen>
      );
    }

    case 'loading':
      return (
        <StepScreen
          label={LABEL}
          question="읽고 있어요. 잠시만 기다려주세요."
          answers={[
            <BigButton key="stop" variant="secondary" onClick={restart}>
              그만할게요
            </BigButton>,
          ]}
        >
          <div className="flex justify-center py-6" role="status" aria-label="읽는 중">
            <span className="size-16 rounded-full border-[6px] border-brand/20 border-t-brand motion-safe:animate-spin" />
          </div>
        </StepScreen>
      );

    case 'failed':
      return (
        <StepScreen
          label={LABEL}
          lead={FAIL_TEXT}
          question={FAIL_BODY}
          answers={[
            <ChildCallButton key="c" />,
            <BigButton key="retry" variant="secondary" onClick={restart}>
              다시 해볼게요
            </BigButton>,
          ]}
        />
      );

    case 'result': {
      // 고지서 날짜를 읽었고 아직 안 지났으면, "다 봤어요" 다음에 달력에 적을지 한 번 묻는다.
      const { result } = phase;
      const due = result.kind === 'letter' && result.dueDate ? parseDueDate(result.dueDate, todayKey()) : null;
      const onSeen = result.kind === 'letter' && due && due >= todayKey() ? () => go({ name: 'saveDue', result, date: due }) : undefined;
      return <ResultView phase={phase} restart={restart} unsure={unsure} onUnsure={() => setUnsure((n) => n + 1)} isMock={isMock} onSeen={onSeen} />;
    }

    case 'saveDue':
      return (
        <StepScreen
          label={LABEL}
          lead={`${formatDate(phase.date)}까지 내는 날이에요.`}
          question={t('calendarAsk')}
          answers={[
            <BigButton
              key="yes"
              onClick={() => {
                // 달력에는 제목, 날짜, 금액만 적는다 (PLAN.md 2. 안전)
                calendar.add({
                  id: newEventId(),
                  title: phase.result.title.slice(0, 60),
                  date: phase.date,
                  time: null,
                  repeat: 'none',
                  exceptions: [],
                  amount: phase.result.amount?.slice(0, 40) ?? null,
                });
                go({ name: 'saved', result: phase.result, date: phase.date });
              }}
            >
              네
            </BigButton>,
            <BigButton key="no" variant="secondary" href="/">
              아니에요
            </BigButton>,
          ]}
        >
          <div className="card p-[18px]">
            <p className="text-body font-bold">{phase.result.title}</p>
            {phase.result.amount ? <p className="text-body">{phase.result.amount}</p> : null}
          </div>
        </StepScreen>
      );

    case 'saved':
      return (
        <StepScreen
          label={LABEL}
          icon={<SuccessMark />}
          question="달력에 적었어요."
          speechExtra={`${formatDate(phase.date)}, ${phase.result.title}.`}
          answers={[
            <BigButton key="home" href="/">
              처음으로
            </BigButton>,
            <BigButton key="cal" variant="secondary" href="/calendar">
              달력 보기
            </BigButton>,
          ]}
        >
          <p className="text-body">
            {formatDate(phase.date)} · {phase.result.title}
          </p>
        </StepScreen>
      );
  }
}

function ResultView({
  phase,
  restart,
  unsure,
  onUnsure,
  isMock,
  onSeen,
}: {
  phase: Extract<Phase, { name: 'result' }>;
  restart: () => void;
  unsure: number;
  onUnsure: () => void;
  isMock: boolean;
  /** 있으면 "다 봤어요"가 달력에 적을지 묻는 화면으로 간다. 없으면 처음으로. */
  onSeen?: () => void;
}) {
  const { result, input } = phase;

  if (result.kind === 'unreadable') {
    return (
      <StepScreen
        label={LABEL}
        lead="잘못하신 거 아니에요."
        question="글자가 잘 안 보여요."
        speechExtra="밝은 곳에서 종이를 평평하게 펴고 다시 찍어주세요."
        answers={[
          <BigButton key="retry" onClick={restart}>
            다시 해볼게요
          </BigButton>,
          <ChildCallButton key="c" variant="secondary" />,
        ]}
      >
        <p className="text-body">밝은 곳에서 종이를 평평하게 펴고 다시 찍어주세요.</p>
      </StepScreen>
    );
  }

  if (result.kind === 'message') {
    const title = result.verdict === 'danger' ? '누르지 마세요.' : '확인이 필요해요.';
    return (
      <StepScreen
        label={LABEL}
        question={result.verdict === 'danger' ? '위험할 수 있는 문자예요.' : '바로 믿으면 안 되는 문자예요.'}
        speechExtra={`${title} ${result.reason} ${result.nextAction}`}
        answers={[
          <ChildCallButton key="c" />,
          <BigButton key="pressed" variant="secondary" href="/emergency" description="돈을 보냈거나 주소를 눌렀을 때">
            이미 눌렀어요
          </BigButton>,
        ]}
        unsure={{
          count: unsure,
          easier: '문자 안의 인터넷 주소나 전화번호를 누르지 말라는 뜻이에요. 궁금하면 원래 알던 번호로 직접 전화해서 물어보세요.',
          onUnsure,
        }}
      >
        <VerdictBanner verdict={result.verdict} />
        <div className="flex flex-col gap-3 card p-[18px]">
          <p className="text-body-sm font-bold text-ink-soft">왜 그런지</p>
          <p className="text-body">{result.reason}</p>
          <p className="text-body-sm font-bold text-ink-soft">지금 할 일</p>
          <p className="text-body font-bold">{result.nextAction}</p>
        </div>
        <MockNotice show={isMock} />
      </StepScreen>
    );
  }

  // letter
  return (
    <StepScreen
      label={LABEL}
      question={result.title}
      speechExtra={`${letterSpeech(result)} 금액과 날짜는 종이에서 한 번 더 보세요.`}
      answers={[
        onSeen ? (
          <BigButton key="home" onClick={onSeen}>
            다 봤어요
          </BigButton>
        ) : (
          <BigButton key="home" href="/">
            다 봤어요
          </BigButton>
        ),
        <ChildCallButton key="c" variant="secondary" />,
      ]}
    >
      <LetterCard result={result} />
      <p className="flex items-start gap-[8px] notice-warn p-[16px] text-body font-bold">
        <InfoIcon className="mt-[4px] size-[26px] shrink-0" />
        금액과 날짜는 종이에서 한 번 더 보세요.
      </p>
      {input.kind === 'photo' ? (
        // eslint-disable-next-line @next/next/no-img-element -- 메모리 안의 사진(data URL)
        <img src={input.jpegDataUrl} alt="찍은 우편물 원본" className="w-full card object-contain" />
      ) : null}
      <MockNotice show={isMock} />
    </StepScreen>
  );
}
