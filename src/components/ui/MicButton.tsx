'use client';

import { MicIcon } from '@/components/ui/icons';

type Props = {
  listening: boolean;
  onPress: () => void;
};

/** 가장 큰 버튼. 누르면 듣기 시작, 다시 누르면 멈춤. */
export function MicButton({ listening, onPress }: Props) {
  return (
    <button
      type="button"
      onClick={onPress}
      aria-pressed={listening}
      className={`flex w-full min-h-16 items-center gap-[16px] rounded-[24px] px-[20px] py-[22px] text-left text-white pressable focus-ring ${
        listening ? 'bg-danger' : 'bg-gradient-to-br from-brand-light to-brand'
      }`}
    >
      <span className="relative chip size-[64px] bg-white text-brand">
        {listening ? (
          <>
            {/* 듣는 동안 물결 두 겹이 번갈아 퍼진다 */}
            <span className="ripple absolute inset-0 rounded-full bg-white/70" aria-hidden="true" />
            <span className="ripple absolute inset-0 rounded-full bg-white/70 [animation-delay:900ms]" aria-hidden="true" />
          </>
        ) : null}
        <MicIcon className={`relative size-[32px] ${listening ? 'text-danger' : ''}`} />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-button font-bold leading-snug tracking-[-0.02em]">{listening ? '듣고 있어요' : '눌러서 말하기'}</span>
        <span className="text-body-sm font-bold leading-snug text-white">
          {listening ? '다 말씀하셨으면 한 번 더 누르세요' : '누르고 하고 싶은 일을 말씀하세요'}
        </span>
      </span>
    </button>
  );
}
