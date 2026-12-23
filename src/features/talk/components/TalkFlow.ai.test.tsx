import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { renderApp, routerPush } from '@/test/utils';
import { TalkFlow } from '@/features/talk/components/TalkFlow';
import type { Intent } from '@/features/intent/types';

// 서버가 있는 것처럼: 키워드로 못 찾은 말만 AI 분류로 간다.
const classify = vi.fn<(text: string) => Promise<Intent | null>>();
vi.mock('@/features/intent/queries/useClassifyIntent', () => ({
  useClassifyIntent: () => ({ available: true, classify }),
}));

const type = async (text: string) => {
  await userEvent.type(await screen.findByRole('textbox'), text);
  await userEvent.click(screen.getByRole('button', { name: '다 적었어요' }));
};

beforeEach(() => {
  classify.mockReset();
  routerPush.mockClear();
});

describe('말하기: 키워드로 못 찾으면 AI에 한 번 더 묻는다', () => {
  it('키워드로 찾으면 AI에 묻지 않는다', async () => {
    renderApp(<TalkFlow />);
    await type('나 연금 얼마 나와?');
    expect(routerPush).toHaveBeenCalledWith('/guide/pension');
    expect(classify).not.toHaveBeenCalled();
  });

  it('AI가 알아들으면 그 화면으로 간다', async () => {
    classify.mockResolvedValue({ kind: 'topic', topic: 'pension' });
    renderApp(<TalkFlow />);
    await type('나라에서 다달이 주는 돈');
    expect(classify).toHaveBeenCalledWith('나라에서 다달이 주는 돈');
    await vi.waitFor(() => expect(routerPush).toHaveBeenCalledWith('/guide/pension'));
  });

  it('기다리는 동안 알아보고 있다고 말하고, 다시 말할 수 있다', async () => {
    classify.mockReturnValue(new Promise(() => {}));
    renderApp(<TalkFlow />);
    await type('그거 있잖아');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('무슨 말씀인지 알아보고 있어요.');
    expect(screen.getByRole('button', { name: /다시 말할게요/ })).toBeInTheDocument();
  });

  it('AI도 모르면(또는 실패하면) 도움 고르기', async () => {
    classify.mockResolvedValue(null);
    renderApp(<TalkFlow />);
    await type('오늘 날씨 어때');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('제가 잘 못 알아들었어요');
  });
});
