'use client';

import { SpeakerIcon } from '@/components/ui/icons';
import { useSpeak } from '@/features/voice/hooks/useSpeak';

/** "다시 듣기". 소리를 낼 수 없는 브라우저에서는 보이지 않는다. */
export function ReplayButton({ text }: { text: string }) {
  const { supported, replay } = useSpeak();
  if (!supported) return null;
  return (
    <button
      type="button"
      onClick={() => replay(text)}
      className="inline-flex min-h-16 items-center gap-[8px] self-start rounded-full bg-soft px-[18px] text-body-sm font-bold text-ink-soft hover:bg-soft-press pressable focus-ring"
    >
      <SpeakerIcon className="size-[22px]" />
      다시 듣기
    </button>
  );
}
