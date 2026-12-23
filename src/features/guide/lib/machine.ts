import type { GuideProgress, StepId, Topic } from '@/features/guide/types';

/**
 * 사용자가 한 단계에서 할 수 있는 대답.
 * - yes: 위쪽(주) 버튼. 예) "네, 맞아요", "있어요", "전화 걸기"
 * - no: 아래쪽(보조) 버튼. 예) "아니에요", "찾아올게요", "통화 끝났어요"
 * - unsure: "잘 모르겠어요"
 */
export type GuideEvent = 'yes' | 'no' | 'unsure';

export type Transition =
  | { kind: 'step'; progress: GuideProgress }
  | { kind: 'exit' }; // 안내를 그만두고 홈으로

type Target = StepId | 'exit' | null; // null: 이 단계에는 없는 대답

const TABLE: Record<StepId, { yes: Target; no: Target }> = {
  confirm: { yes: 'prepare', no: 'exit' },
  prepare: { yes: 'call', no: 'wait' },
  wait: { yes: 'call', no: null },
  call: { yes: 'check', no: 'check' }, // 전화 걸기 / 통화 끝났어요
  check: { yes: 'done', no: 'failed' },
  failed: { yes: 'call', no: null }, // 다시 하기 (자녀 전화는 단계 이동이 아님)
  done: { yes: null, no: null },
};

export function startGuide(topic: Topic): GuideProgress {
  return { topic, step: 'confirm', unsureCount: 0 };
}

export function transition(progress: GuideProgress, event: GuideEvent): Transition {
  if (event === 'unsure') {
    if (progress.step === 'done') return { kind: 'step', progress };
    return {
      kind: 'step',
      progress: { ...progress, unsureCount: progress.unsureCount + 1 },
    };
  }

  const target = TABLE[progress.step][event];
  if (target === null) return { kind: 'step', progress };
  if (target === 'exit') return { kind: 'exit' };
  return { kind: 'step', progress: { topic: progress.topic, step: target, unsureCount: 0 } };
}

/** 이 단계에 해당 대답이 있는지. 화면이 버튼을 만들 때 쓴다. */
export function canAnswer(step: StepId, event: Exclude<GuideEvent, 'unsure'>): boolean {
  return TABLE[step][event] !== null;
}
