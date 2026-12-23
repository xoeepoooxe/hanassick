import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderApp, routerPush } from '@/test/utils';
import { GuideFlow } from '@/features/guide/components/GuideFlow';
import { STORAGE_KEYS } from '@/lib/storage/keys';

const question = () => screen.findByRole('heading', { level: 1 });
const click = (name: string | RegExp) => userEvent.click(screen.getByRole('button', { name }));

describe('연금 안내 전체 흐름 (버튼만)', () => {
  it('확인 → 신분증 찾기 → 전화 → 완료', async () => {
    renderApp(<GuideFlow topic="pension" />);

    expect(await question()).toHaveTextContent('국민연금이 얼마 나오는지 궁금하세요?');
    await click('네, 맞아요');

    expect(await question()).toHaveTextContent('신분증이 옆에 있으세요?');
    await click('찾아올게요');

    expect(await question()).toHaveTextContent('천천히 찾아오세요');
    expect(within(screen.getByTestId('answers')).getAllByRole('button')).toHaveLength(1);
    await click('찾았어요');

    expect(await question()).toHaveTextContent('아래 버튼을 누르고 이렇게 말씀하세요');
    expect(screen.getByText(/제 예상 연금액이 궁금해요/)).toBeInTheDocument();
    expect(screen.getByText(/통화료는 나올 수 있어요/)).toBeInTheDocument();
    const call = screen.getByRole('link', { name: /전화 걸기/ });
    expect(call).toHaveAttribute('href', 'tel:1355');
    expect(screen.getByText('1355')).toBeInTheDocument();
    // jsdom은 tel: 이동을 하지 않으므로 클릭만 확인한다.
    call.addEventListener('click', (e) => e.preventDefault());
    await userEvent.click(call);

    expect(await question()).toHaveTextContent('전화는 잘 하셨어요?');
    await click('네');

    expect(await question()).toHaveTextContent('다 끝났어요');
    // 완료하면 저장값을 지운다.
    expect(localStorage.getItem(STORAGE_KEYS.progress)).toBeNull();
  });

  it('잘 안 됐어요 → 잘못하신 거 아니에요 → 다시 하기', async () => {
    localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify({ topic: 'pension', step: 'check', unsureCount: 0 }));
    renderApp(<GuideFlow topic="pension" />);

    expect(await question()).toHaveTextContent('전화는 잘 하셨어요?');
    await click('잘 안 됐어요');
    expect(screen.getByText('잘못하신 거 아니에요.')).toBeInTheDocument();
    expect(screen.getByText('자녀에게 전화')).toBeInTheDocument();
    await click('다시 해볼게요');
    expect(await question()).toHaveTextContent('아래 버튼을 누르고');
  });

  it('아니에요를 누르면 홈으로 간다', async () => {
    routerPush.mockClear();
    renderApp(<GuideFlow topic="pension" />);
    await question();
    await click('아니에요');
    expect(routerPush).toHaveBeenCalledWith('/');
  });

  it('잘 모르겠어요 1회는 쉬운 설명, 2회는 자녀 연결 제안. 단계가 바뀌면 초기화', async () => {
    renderApp(<GuideFlow topic="pension" />);
    await question();
    await click('네, 맞아요');

    await click('잘 모르겠어요');
    expect(screen.getByText(/주민등록증이나 운전면허증/)).toBeInTheDocument();
    expect(screen.queryByTestId('ask-child')).not.toBeInTheDocument();

    await click('잘 모르겠어요');
    expect(screen.getByTestId('ask-child')).toBeInTheDocument();

    await click('있어요');
    expect(screen.queryByTestId('ask-child')).not.toBeInTheDocument();
    expect(screen.queryByText(/쉽게 말씀드릴게요/)).not.toBeInTheDocument();
  });

  it('기다림 단계에서 새로고침해도 같은 단계로 돌아온다', async () => {
    const first = renderApp(<GuideFlow topic="pension" />);
    await question();
    await click('네, 맞아요');
    await click('찾아올게요');
    expect(await question()).toHaveTextContent('천천히 찾아오세요');
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.progress)!)).toEqual({
      topic: 'pension',
      step: 'wait',
      unsureCount: 0,
    });

    first.unmount(); // 새로고침 흉내
    renderApp(<GuideFlow topic="pension" />);
    expect(await question()).toHaveTextContent('천천히 찾아오세요');
  });

  it('저장값이 망가져 있으면 처음부터 시작한다', async () => {
    localStorage.setItem(STORAGE_KEYS.progress, '{"topic":"pension","step":"???"}');
    renderApp(<GuideFlow topic="pension" />);
    expect(await question()).toHaveTextContent('국민연금이 얼마 나오는지 궁금하세요?');
  });
});

describe('용건 넓히기 (topics.ts만 추가)', () => {
  it.each([
    ['health', '건강보험료가 얼마인지 궁금하세요?', 'tel:15771000'],
    ['tax', '내야 할 세금이 있는지 궁금하세요?', 'tel:126'],
  ] as const)('%s 안내도 같은 화면으로 동작한다', async (topic, q, tel) => {
    renderApp(<GuideFlow topic={topic} />);
    expect(await question()).toHaveTextContent(q);
    await click('네, 맞아요');
    await click('있어요');
    expect(screen.getByRole('link', { name: /전화 걸기/ })).toHaveAttribute('href', tel);
  });

  it('말투를 바꾸면 질문 말투가 바뀌고, 돈 관련 질문은 표준어 그대로', async () => {
    renderApp(<GuideFlow topic="pension" />, { settings: { dialect: 'gyeongsang' } });
    expect(await question()).toHaveTextContent('국민연금이 얼마 나오는지 궁금하세요?');
    await click('네, 맞아요');
    expect(await question()).toHaveTextContent('신분증 옆에 있습니꺼?');
  });
});
