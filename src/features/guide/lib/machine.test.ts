import { describe, expect, it } from 'vitest';
import { startGuide, transition, type GuideEvent } from '@/features/guide/lib/machine';
import type { GuideProgress, StepId } from '@/features/guide/types';

const at = (step: StepId, unsureCount = 0): GuideProgress => ({ topic: 'pension', step, unsureCount });
const stepAfter = (step: StepId, event: GuideEvent) => {
  const r = transition(at(step), event);
  return r.kind === 'exit' ? 'exit' : r.progress.step;
};

describe('startGuide', () => {
  it('용건 확인 단계에서 시작한다', () => {
    expect(startGuide('pension')).toEqual({ topic: 'pension', step: 'confirm', unsureCount: 0 });
  });
});

describe('transition', () => {
  it.each<[StepId, GuideEvent, StepId | 'exit']>([
    ['confirm', 'yes', 'prepare'],
    ['confirm', 'no', 'exit'],
    ['prepare', 'yes', 'call'],
    ['prepare', 'no', 'wait'],
    ['wait', 'yes', 'call'],
    ['call', 'yes', 'check'],
    ['call', 'no', 'check'],
    ['check', 'yes', 'done'],
    ['check', 'no', 'failed'],
    ['failed', 'yes', 'call'],
  ])('%s 단계에서 %s → %s', (from, event, to) => {
    expect(stepAfter(from, event)).toBe(to);
  });

  it.each<[StepId, GuideEvent]>([
    ['wait', 'no'],
    ['failed', 'no'],
    ['done', 'yes'],
    ['done', 'no'],
    ['done', 'unsure'],
  ])('%s 단계에 없는 대답 %s는 아무것도 바꾸지 않는다', (step, event) => {
    const p = at(step);
    const r = transition(p, event);
    expect(r).toEqual({ kind: 'step', progress: p });
  });

  it('잘 모르겠어요는 같은 단계에서 횟수만 올린다', () => {
    let p = at('prepare');
    for (const expected of [1, 2, 3]) {
      const r = transition(p, 'unsure');
      if (r.kind !== 'step') throw new Error('exit');
      expect(r.progress).toEqual({ topic: 'pension', step: 'prepare', unsureCount: expected });
      p = r.progress;
    }
  });

  it('단계가 바뀌면 잘 모르겠어요 횟수를 0으로 되돌린다', () => {
    const r = transition(at('prepare', 2), 'yes');
    expect(r).toEqual({ kind: 'step', progress: { topic: 'pension', step: 'call', unsureCount: 0 } });
  });

  it('원래 값을 바꾸지 않는다(순수 함수)', () => {
    const p = at('confirm');
    const copy = { ...p };
    transition(p, 'yes');
    transition(p, 'unsure');
    expect(p).toEqual(copy);
  });

  it('신분증을 찾으러 다녀와도 끝까지 갈 수 있다', () => {
    const path: GuideEvent[] = ['yes', 'no', 'yes', 'yes', 'yes'];
    let p = startGuide('pension');
    const steps: StepId[] = [p.step];
    for (const e of path) {
      const r = transition(p, e);
      if (r.kind !== 'step') throw new Error('exit');
      p = r.progress;
      steps.push(p.step);
    }
    expect(steps).toEqual(['confirm', 'prepare', 'wait', 'call', 'check', 'done']);
  });
});
