'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { ReplayButton } from '@/components/screen/ReplayButton';
import { BigButton } from '@/components/ui/BigButton';
import { SpeakerIcon } from '@/components/ui/icons';
import { DIALECT_LABEL, message } from '@/features/dialect/lib/messages';
import { DIALECTS, type Dialect } from '@/features/dialect/types';
import { useSettings } from '@/features/settings/queries/useSettings';
import { useSpeak } from '@/features/voice/hooks/useSpeak';

const QUESTION = '어떤 말투가 편하세요?';

/** 첫 실행 말투 선택. 화면 위 "말투" 버튼으로 언제든 다시 온다. (홈처럼 버튼 수 예외 화면) */
export function WelcomeScreen() {
  const { settings, firstRun, update } = useSettings();
  const router = useRouter();
  const { replay } = useSpeak();
  const [selected, setSelected] = useState<Dialect | null>(firstRun ? null : settings.dialect);

  const choose = (d: Dialect) => {
    setSelected(d);
    // 누르면 그 말투로 인사말을 들려준다. (누른 것이 첫 터치라 소리를 낼 수 있다)
    replay(message('greeting', d));
  };

  const confirm = () => {
    if (!selected) return;
    update({ dialect: selected });
    router.push('/');
  };

  return (
    <section className="flex flex-1 flex-col gap-6" aria-labelledby="welcome-question">
      <div className="flex flex-col gap-3">
        {firstRun ? (
          <p className="self-start text-body-sm font-bold text-brand-ink">처음 오셨네요</p>
        ) : null}
        <h1 id="welcome-question" className="text-question font-extrabold leading-tight tracking-[-0.03em]">
          {QUESTION}
        </h1>
        <p className="text-body text-ink-soft">누르면 그 말투로 인사해 드려요.</p>
        <ReplayButton text={QUESTION} />
      </div>

      <div className="flex flex-col gap-[12px]" role="radiogroup" aria-label="말투">
        {DIALECTS.map((d) => {
          const on = selected === d;
          return (
            <button
              key={d}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => choose(d)}
              className={`flex min-h-16 w-full items-center gap-[14px] rounded-[18px] border-[2px] px-[18px] py-[16px] text-left transition-[border-color,background-color] duration-150 focus-ring ${
                on ? 'border-brand bg-brand-soft' : 'border-transparent bg-soft hover:bg-soft-press'
              }`}
            >
              <span
                aria-hidden="true"
                className={`chip size-[30px] border-[2.5px] ${on ? 'border-brand bg-brand' : 'border-ink/30 bg-white'}`}
              >
                {on ? <span className="size-[12px] rounded-full bg-white" /> : null}
              </span>
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="text-button font-bold leading-snug">{DIALECT_LABEL[d]}</span>
                {on ? (
                  <span className="mt-1 flex items-start gap-[6px] text-body text-brand-ink">
                    <SpeakerIcon className="mt-[6px] size-[22px] shrink-0" />“{message('greeting', d)}”
                  </span>
                ) : null}
              </span>
            </button>
          );
        })}
      </div>

      <p className="text-body-sm text-ink-soft">
        소리는 표준어 억양으로 나와요. 돈이나 사기 안내는 모든 말투에서 표준어로 알려드려요.
      </p>

      <div className="mt-auto pt-2">
        {selected ? (
          <BigButton onClick={confirm}>이걸로 할게요</BigButton>
        ) : (
          <p className="tint p-[16px] text-center text-body font-bold">위에서 하나를 눌러주세요</p>
        )}
      </div>
    </section>
  );
}
