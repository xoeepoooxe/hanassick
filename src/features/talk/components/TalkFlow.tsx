'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { StepScreen } from '@/components/screen/StepScreen';
import { BigButton } from '@/components/ui/BigButton';
import { CallButton } from '@/components/ui/CallButton';
import { MicButton } from '@/components/ui/MicButton';
import { MicIcon, PhoneIcon, TextIcon } from '@/components/ui/icons';
import { useMessage } from '@/features/dialect/hooks/useMessage';
import { ChildCallButton, ChildCallList } from '@/features/family/components/ChildCallButton';
import { matchChildren } from '@/features/family/lib/children';
import { useChildren } from '@/features/family/queries/useChildren';
import type { Child } from '@/features/family/types';
import { useGuideProgress } from '@/features/guide/queries/useGuideProgress';
import { HelpMenu } from '@/features/home/components/HelpMenu';
import { matchKeyword } from '@/features/intent/lib/matchKeyword';
import { useClassifyIntent } from '@/features/intent/queries/useClassifyIntent';
import type { Intent } from '@/features/intent/types';
import { useListen } from '@/features/voice/hooks/useListen';
import { getLastSpoken, type LastSpoken } from '@/features/voice/lib/lastSpoken';
import { useVoiceNotice } from '@/features/voice/queries/useVoiceNotice';

type Phase = 'voice' | 'typing' | 'thinking' | 'medical' | 'proxyCall' | 'proxyHelp' | 'repeat' | 'confirmExplain' | 'confirmChild' | 'unknown';

const textareaClass =
  'field min-h-[7rem] p-[14px]';

export function TalkFlow() {
  const children = useChildren();
  const guide = useGuideProgress();
  const router = useRouter();
  const t = useMessage();

  const [phase, setPhase] = useState<Phase>('voice');
  const voiceNotice = useVoiceNotice();
  const [heard, setHeard] = useState('');
  const [typed, setTyped] = useState('');
  const [emptyError, setEmptyError] = useState(false);
  const [callees, setCallees] = useState<Child[]>([]);
  const [last, setLast] = useState<LastSpoken | null>(null);

  const classifier = useClassifyIntent();
  // 말할 때마다 1씩 늘린다. AI 답이 늦게 와도 그사이 다시 말했으면 버린다.
  const turnRef = useRef(0);

  const handle = (text: string) => {
    setHeard(text);
    const turn = ++turnRef.current;
    const intent = matchKeyword(text);
    if (intent) return route(intent, text);
    if (!classifier.available) return setPhase('unknown');

    // 키워드로 못 찾을 때만 AI에 한 번 더 묻는다. 모르거나 실패하면 "못 알아들었어요".
    setPhase('thinking');
    void classifier.classify(text).then((found) => {
      if (turnRef.current !== turn) return;
      if (found) route(found, text);
      else setPhase('unknown');
    });
  };

  const sayAgain = () => {
    turnRef.current += 1;
    setPhase('voice');
  };

  const route = (intent: Intent, text: string) => {
    switch (intent.kind) {
      case 'medical':
        // 몸이 위급하면 확인 없이 119 버튼부터. 앱이 대신 걸지는 않는다.
        return setPhase('medical');
      case 'schedule':
        // 적거나 바꾸거나 지우기 전에 달력에서 확인한다.
        return router.push(`/calendar?q=${encodeURIComponent(text)}`);
      case 'proxyCall':
        // 대신 전화는 2차 출시 때. 지금은 직접 거시도록 돕는다.
        return setPhase('proxyCall');
      case 'scamCall':
        // 통화 중일 수 있으니 확인 없이 바로 "끊으세요".
        return router.push('/scam-call');
      case 'repeat':
        setLast(getLastSpoken());
        return setPhase('repeat');
      case 'medicine':
        return router.push('/medicine');
      case 'checkin':
        return router.push('/checkin');
      case 'magnifier':
        return router.push('/magnifier');
      case 'emergency':
        // 긴급은 확인 없이 바로 간다.
        return router.push('/emergency');
      case 'topic':
        // 안내의 첫 단계가 "네/아니에요" 확인 질문이다.
        guide.start(intent.topic);
        return router.push(`/guide/${intent.topic}`);
      case 'explain':
        return setPhase('confirmExplain');
      case 'child': {
        // "아들한테"라고 하면 아들만. 누군지 모르면 모두 보여준다.
        const matched = matchChildren(text, children);
        setCallees(matched.length ? matched : children);
        return setPhase('confirmChild');
      }
    }
  };

  const listen = useListen(handle);
  const micBroken = listen.status === 'denied' || listen.status === 'error';
  const effectivePhase: Phase = phase === 'voice' && (!listen.supported || micBroken) ? 'typing' : phase;

  // 처음 쓸 때: 목소리가 외부 서버로 갈 수 있다는 안내
  if (effectivePhase === 'voice' && !voiceNotice.seen) {
    return (
      <StepScreen
        label="말하기"
        question="말로 하시기 전에 알려드려요."
        speechExtra="말씀하신 목소리는 글자로 바꾸려고 구글이나 애플 같은 회사 서버로 보내질 수 있어요. 저희 앱은 목소리를 저장하지 않아요."
        answers={[
          <BigButton
            key="ok"
            onClick={() => {
              voiceNotice.markSeen();
            }}
          >
            알겠어요
          </BigButton>,
          <BigButton key="type" variant="secondary" icon={<TextIcon className="size-[28px] shrink-0" />} onClick={() => setPhase('typing')}>
            글로 쓸게요
          </BigButton>,
        ]}
      >
        <p className="text-body">
          말씀하신 목소리는 글자로 바꾸려고 <strong>구글이나 애플 같은 회사 서버</strong>로 보내질 수 있어요.
        </p>
        <p className="text-body text-ink-soft">저희 앱은 목소리를 저장하지 않아요.</p>
      </StepScreen>
    );
  }

  switch (effectivePhase) {
    case 'voice':
      return (
        <StepScreen
          label="말하기"
          question={t('talkPrompt')}
          answers={[
            <MicButton key="mic" listening={listen.status === 'listening'} onPress={listen.status === 'listening' ? listen.stop : listen.start} />,
            <BigButton key="type" variant="secondary" icon={<TextIcon className="size-[28px] shrink-0" />} onClick={() => setPhase('typing')}>
              글로 쓸게요
            </BigButton>,
          ]}
        >
          <div className="card p-[18px]" aria-live="polite">
            {listen.transcript ? (
              <>
                <p className="text-body-sm font-bold text-ink-soft">들은 말</p>
                <p className="mt-1 text-script font-bold">“{listen.transcript}”</p>
              </>
            ) : (
              <>
                <p className="text-body-sm font-bold text-ink-soft">이렇게 말씀해 보세요</p>
                <ul className="mt-1 flex flex-col gap-1 text-body">
                  <li>“연금 얼마 나와?”</li>
                  <li>“화요일 10시에 치과 가”</li>
                  <li>“이상한 문자가 왔어”</li>
                </ul>
              </>
            )}
          </div>
        </StepScreen>
      );

    case 'typing':
      return (
        <StepScreen
          label="말하기"
          question="어떤 일인지 적어주세요."
          speechExtra="자판의 마이크를 누르고 말씀하셔도 돼요."
          answers={[
            <BigButton
              key="send"
              onClick={() => {
                if (!typed.trim()) return setEmptyError(true);
                setEmptyError(false);
                handle(typed.trim());
              }}
            >
              다 적었어요
            </BigButton>,
            listen.supported && !micBroken ? (
              <BigButton key="voice" variant="secondary" icon={<MicIcon className="size-[28px] shrink-0" />} onClick={() => setPhase('voice')}>
                말로 할게요
              </BigButton>
            ) : null,
          ]}
        >
          {micBroken ? (
            <p role="status" className="rise tint p-[16px] text-body">
              잘못하신 거 아니에요. 지금은 마이크를 쓸 수 없어서 글로 받을게요.
            </p>
          ) : null}
          <label className="flex flex-col gap-2 text-body font-bold">
            <span className="flex items-start gap-[8px] font-normal">
              <MicIcon className="mt-[6px] size-[24px] shrink-0 text-brand-ink" />
              자판의 마이크를 누르고 말씀하셔도 돼요.
            </span>
            <textarea className={textareaClass} value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="예) 연금 얼마 나와?" />
          </label>
          {emptyError ? (
            <p role="alert" className="rise text-body font-bold text-danger">
              아직 적은 글이 없어요.
            </p>
          ) : null}
        </StepScreen>
      );

    case 'medical':
      return (
        <StepScreen
          label="말하기"
          question="지금 119에 전화하세요."
          speechExtra="아래 버튼을 누르면 119로 전화가 걸려요."
          answers={[<CallButton key="119" to="119" phone="119" label="119에 전화" />]}
        >
          <Heard text={heard} />
        </StepScreen>
      );

    case 'proxyCall':
      return (
        <StepScreen
          label="말하기"
          question="아직 대신 전화는 못 해요. 직접 거시도록 도와드릴까요?"
          answers={[
            <BigButton key="y" onClick={() => setPhase('proxyHelp')}>네</BigButton>,
            <BigButton key="n" variant="secondary" onClick={() => setPhase('voice')}>아니에요</BigButton>,
          ]}
        >
          <Heard text={heard} />
        </StepScreen>
      );

    case 'proxyHelp':
      return (
        <StepScreen
          label="말하기"
          question="전화 화면을 열어드릴게요."
          speechExtra="전화번호를 누르고, 상대가 받으면 아래 말을 읽어주세요."
          answers={[
            <BigButton
              key="dial"
              href="tel:"
              variant="call"
              icon={<PhoneIcon className="size-[28px] shrink-0" />}
              description="번호는 직접 눌러주세요"
            >
              전화 화면 열기
            </BigButton>,
            <BigButton key="home" variant="secondary" href="/">
              처음으로
            </BigButton>,
          ]}
        >
          <div className="card flex flex-col gap-[8px] p-[18px]">
            <p className="text-body-sm font-bold text-ink-soft">이렇게 말씀하세요</p>
            <p className="text-script font-bold leading-snug">“안녕하세요. 예약 때문에 전화드렸어요.”</p>
            <p className="text-body">그다음 날짜와 시간을 말씀하시면 돼요.</p>
          </div>
          <p className="notice-warn p-[16px] text-body">
            이름이나 생일을 물어볼 수 있어요. <strong>비밀번호·인증번호는 알려주지 마세요.</strong>
          </p>
        </StepScreen>
      );

    case 'confirmExplain':
      return (
        <StepScreen
          label="말하기"
          question={t('explainConfirm')}
          answers={[
            <BigButton key="y" href="/explain">네, 맞아요</BigButton>,
            <BigButton key="n" variant="secondary" onClick={() => setPhase('voice')}>아니에요</BigButton>,
          ]}
        >
          <Heard text={heard} />
        </StepScreen>
      );

    case 'confirmChild': {
      const one = callees.length === 1 ? callees[0] : null;
      return (
        <StepScreen
          label="말하기"
          question={one ? `${one.name}에게 전화할까요?` : callees.length ? '누구에게 전화할까요?' : t('childConfirm')}
          answers={[
            callees.length ? <ChildCallList key="c" only={callees} /> : <ChildCallButton key="c" />,
            <BigButton key="n" variant="secondary" onClick={() => setPhase('voice')}>아니에요</BigButton>,
          ]}
        >
          <Heard text={heard} />
        </StepScreen>
      );
    }

    case 'repeat':
      return (
        <StepScreen
          label="말하기"
          question={last ? '방금 이렇게 말씀드렸어요.' : '아직 들려드린 말이 없어요.'}
          speechExtra={last?.text}
          answers={[
            last ? (
              <BigButton key="go" href={last.path}>
                그 화면으로 가기
              </BigButton>
            ) : (
              <BigButton key="again" icon={<MicIcon className="size-[28px] shrink-0" />} onClick={() => setPhase('voice')}>
                다시 말할게요
              </BigButton>
            ),
            <BigButton key="home" variant="secondary" href="/">
              처음으로
            </BigButton>,
          ]}
        >
          {last ? <p className="card p-[18px] text-script font-bold leading-snug">{last.text}</p> : null}
        </StepScreen>
      );

    case 'thinking':
      return (
        <StepScreen
          label="말하기"
          question="무슨 말씀인지 알아보고 있어요."
          answers={[
            <BigButton key="again" variant="secondary" icon={<MicIcon className="size-[28px] shrink-0" />} onClick={sayAgain}>
              다시 말할게요
            </BigButton>,
          ]}
        >
          <Heard text={heard} />
        </StepScreen>
      );

    case 'unknown':
      return (
        <StepScreen
          label="말하기"
          question={t('notUnderstood')}
          answers={[
            <BigButton key="again" variant="secondary" icon={<MicIcon className="size-[28px] shrink-0" />} onClick={() => setPhase('voice')}>
              다시 말할게요
            </BigButton>,
          ]}
        >
          <Heard text={heard} />
          <HelpMenu />
        </StepScreen>
      );
  }
}

function Heard({ text }: { text: string }) {
  if (!text) return null;
  return (
    <p className="tint p-[16px] text-body">
      <span className="font-bold">들은 말: </span>“{text}”
    </p>
  );
}
