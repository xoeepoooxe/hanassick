import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '@/test/utils';
import { StepScreen } from '@/components/screen/StepScreen';
import { BigButton } from '@/components/ui/BigButton';

const answers: [React.ReactNode, React.ReactNode] = [
  <BigButton key="a" onClick={() => {}}>있어요</BigButton>,
  <BigButton key="b" variant="secondary" onClick={() => {}}>찾아올게요</BigButton>,
];

describe('StepScreen', () => {
  it('질문 하나와 답 버튼 2개, 잘 모르겠어요를 보여준다', async () => {
    renderApp(<StepScreen question="신분증이 옆에 있으세요?" answers={answers} unsure={{ count: 0, easier: '쉬운 설명', onUnsure: () => {} }} />);
    expect(await screen.findAllByRole('heading', { level: 1 })).toHaveLength(1);
    const answerArea = screen.getByTestId('answers');
    expect(within(answerArea).getAllByRole('button')).toHaveLength(2);
    expect(screen.getByRole('button', { name: '잘 모르겠어요' })).toBeInTheDocument();
    expect(screen.queryByText('쉬운 설명')).not.toBeInTheDocument();
  });

  it('잘 모르겠어요 1회: 더 쉬운 설명만 보여준다', async () => {
    renderApp(<StepScreen question="질문" answers={answers} unsure={{ count: 1, easier: '쉬운 설명', onUnsure: () => {} }} />);
    expect(await screen.findByText('쉬운 설명')).toBeInTheDocument();
    expect(screen.queryByTestId('ask-child')).not.toBeInTheDocument();
  });

  it('잘 모르겠어요 2회: 자녀 연결을 제안한다', async () => {
    renderApp(<StepScreen question="질문" answers={answers} unsure={{ count: 2, easier: '쉬운 설명', onUnsure: () => {} }} />);
    expect(await screen.findByText('쉬운 설명')).toBeInTheDocument();
    const ask = screen.getByTestId('ask-child');
    expect(within(ask).getByText('자녀에게 전화')).toBeInTheDocument();
  });

  it('잘 모르겠어요를 누르면 onUnsure를 부른다', async () => {
    const onUnsure = vi.fn();
    renderApp(<StepScreen question="질문" answers={answers} unsure={{ count: 0, easier: 'x', onUnsure }} />);
    await userEvent.click(await screen.findByRole('button', { name: '잘 모르겠어요' }));
    expect(onUnsure).toHaveBeenCalledOnce();
  });
});
