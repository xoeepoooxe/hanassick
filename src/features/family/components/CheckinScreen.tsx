'use client';

import { useState } from 'react';
import { ReplayButton } from '@/components/screen/ReplayButton';
import { BigButton, bigButtonClass } from '@/components/ui/BigButton';
import { ChatIcon } from '@/components/ui/icons';
import { smsHref } from '@/features/family/lib/children';
import { useChildren } from '@/features/family/queries/useChildren';
import type { Child } from '@/features/family/types';
import { useAutoSpeak } from '@/features/voice/hooks/useSpeak';

export const CHECKIN_MESSAGES = ['오늘도 잘 지내요 😊', '밥 잘 먹었어요 🍚', '보고 싶어요 ❤️'] as const;

const optionClass = (on: boolean) =>
  `flex min-h-16 cursor-pointer items-center gap-[14px] rounded-[18px] border-[2px] px-[16px] py-[12px] transition-colors has-[:focus-visible]:outline-[4px] has-[:focus-visible]:outline-focus ${
    on ? 'border-brand bg-brand-soft' : 'border-transparent bg-soft'
  }`;

/**
 * 안부 한 번 누르기.
 * 앱이 문자를 보내지 않는다. 글이 적힌 문자 창을 열어주고, 보내기는 어르신이 직접 누른다.
 */
export function CheckinScreen({ only }: { only?: Child[] }) {
  const saved = useChildren();
  const children = only ?? saved;
  const [message, setMessage] = useState<string>(CHECKIN_MESSAGES[0]);
  const [opened, setOpened] = useState(false);

  const question = children.length === 0 ? '자녀 번호가 아직 없어요.' : '어떤 말을 보낼까요?';
  const speech = opened ? '문자 창이 열리면 보내기를 눌러주세요.' : question;
  useAutoSpeak(speech);

  return (
    <section className="flex flex-1 flex-col gap-[24px]" aria-labelledby="checkin-title">
      <div className="flex flex-col gap-[14px]">
        <p className="text-body-sm font-bold text-brand-ink">안부 보내기</p>
        <h1 id="checkin-title" className="text-question font-extrabold leading-tight tracking-[-0.03em]">
          {question}
        </h1>
        <ReplayButton text={speech} />
      </div>

      {children.length === 0 ? (
        <div className="mt-auto">
          <BigButton href="/settings?need=child">번호 넣으러 가기</BigButton>
        </div>
      ) : (
        <>
          <fieldset className="flex flex-col gap-[10px]">
            <legend className="sr-only">보낼 말</legend>
            {CHECKIN_MESSAGES.map((m) => (
              <label key={m} className={optionClass(message === m)}>
                <input type="radio" name="message" checked={message === m} onChange={() => setMessage(m)} className="size-7 accent-brand" />
                <span className="text-button font-bold">{m}</span>
              </label>
            ))}
          </fieldset>

          {opened ? (
            <p role="status" className="rise tint p-[16px] text-body">
              문자 창이 열리면 <strong>보내기</strong>를 눌러주세요.
            </p>
          ) : null}

          <div className="mt-auto flex flex-col gap-[12px]">
            {children.map((c) => (
              <a
                key={`${c.name}-${c.phone}`}
                href={smsHref(c.phone, message)}
                onClick={() => setOpened(true)}
                className={bigButtonClass('primary')}
              >
                <span className="chip size-[44px] bg-white text-brand">
                  <ChatIcon className="size-[24px]" />
                </span>
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="text-button font-bold leading-snug">{c.name}에게 보내기</span>
                  <span className="text-body-sm leading-snug text-white/85">문자 창이 열려요</span>
                </span>
              </a>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
