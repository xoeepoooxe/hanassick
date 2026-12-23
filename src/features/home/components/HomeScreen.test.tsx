import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderApp, routerReplace } from '@/test/utils';
import { HomeScreen } from '@/features/home/components/HomeScreen';
import { resetTakenCache } from '@/features/medicine/queries/useMedicine';
import { DEFAULT_SETTINGS } from '@/features/settings/types';
import { STORAGE_KEYS } from '@/lib/storage/keys';

function seedTwoKids() {
  localStorage.setItem(
    STORAGE_KEYS.settings,
    JSON.stringify({
      ...DEFAULT_SETTINGS,
      children: [
        { name: '딸 민지', phone: '010-1234-5678' },
        { name: '큰아들', phone: '010-2222-3333' },
      ],
    }),
  );
}

describe('홈', () => {
  it('말하기와 보여주기만 크게, 용건 버튼은 홈에 없다', async () => {
    renderApp(<HomeScreen />);
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('무엇을 도와드릴까요?');
    expect(screen.getByRole('link', { name: /말하기/ })).toHaveAttribute('href', '/talk');
    expect(screen.getByTestId('example').textContent).toMatch(/^“.+”$/);
    expect(screen.getByRole('link', { name: /보여주기/ })).toHaveAttribute('href', '/explain');
    expect(screen.getByRole('link', { name: /이미 눌렀어요/ })).toHaveAttribute('href', '/emergency');
    expect(screen.getByRole('link', { name: /뭘 할 수 있어요/ })).toHaveAttribute('href', '/help');
    expect(screen.getByRole('link', { name: /달력 보기/ })).toHaveAttribute('href', '/calendar');
    expect(screen.queryByRole('button', { name: /연금/ })).not.toBeInTheDocument();
    expect(screen.getByText('자녀에게 전화')).toBeInTheDocument();
    expect(screen.queryByTestId('resume')).not.toBeInTheDocument();
  });

  it('오늘 남은 일정 중 가장 가까운 것을 날짜 줄에 보여준다', async () => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    localStorage.setItem(
      STORAGE_KEYS.events,
      JSON.stringify([{ id: 'a', title: '치과', date: today, time: null, repeat: 'none', exceptions: [], amount: null }]),
    );
    renderApp(<HomeScreen />);
    expect(await screen.findByRole('link', { name: /치과.*달력 보기/ })).toBeInTheDocument();
  });

  it('자녀 번호가 없으면 자녀에게 전화는 설정 화면으로 안내한다', async () => {
    renderApp(<HomeScreen />);
    const link = (await screen.findByText('자녀에게 전화')).closest('a');
    expect(link).toHaveAttribute('href', '/settings?need=child');
  });

  it('자녀 번호가 있으면 바로 전화를 건다', async () => {
    localStorage.setItem(
      STORAGE_KEYS.settings,
      JSON.stringify({ ...DEFAULT_SETTINGS, children: [{ name: '딸 민지', phone: '010-1234-5678' }] }),
    );
    renderApp(<HomeScreen />);
    const link = await screen.findByRole('link', { name: /자녀에게 전화/ });
    expect(link).toHaveAttribute('href', 'tel:01012345678');
    expect(link).toHaveTextContent('딸 민지');
  });

  it('하던 일이 있으면 인사말 자리에서 이어서 할지 묻는다', async () => {
    sessionStorage.clear();
    localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify({ topic: 'pension', step: 'wait', unsureCount: 0 }));
    renderApp(<HomeScreen />);
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('하시던 연금 전화, 이어서 할까요?');
    expect(screen.getByRole('link', { name: '네' })).toHaveAttribute('href', '/guide/pension');
  });

  it('나중에요를 누르면 평소 홈이 되고 하던 일은 지우지 않는다', async () => {
    sessionStorage.clear();
    localStorage.setItem(STORAGE_KEYS.progress, JSON.stringify({ topic: 'pension', step: 'wait', unsureCount: 0 }));
    renderApp(<HomeScreen />);
    await userEvent.click(await screen.findByRole('button', { name: '나중에요' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('무엇을 도와드릴까요?');
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.progress)!).step).toBe('wait');
    sessionStorage.clear();
  });

  it('자녀가 여럿이면 누구에게 걸지 고르는 화면으로 간다', async () => {
    seedTwoKids();
    renderApp(<HomeScreen />);
    const link = (await screen.findByText('자녀에게 전화')).closest('a');
    expect(link).toHaveAttribute('href', '/call-child');
    expect(link).toHaveTextContent('2명 중 고르기');
  });

  it('먹을 때가 된 약이 있으면 드셨는지 묻고, 먹었어요를 누르면 시각을 보여준다', async () => {
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
    resetTakenCache();
    sessionStorage.clear();
    localStorage.setItem(
      STORAGE_KEYS.events,
      JSON.stringify([{ id: 'm', title: '혈압약', date: today, time: null, repeat: 'daily', exceptions: [], amount: null }]),
    );
    renderApp(<HomeScreen />);
    expect(await screen.findByText(/혈압약, 드셨어요\?/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '먹었어요' }));
    expect(screen.getByTestId('medicine-card')).toHaveTextContent('오늘 약 1개 중 1개 드셨어요');
    expect(screen.getByTestId('medicine-card')).toHaveTextContent(/혈압약 .+에 드셨어요/);
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.taken)!)).toHaveLength(1);
  });

  it('첫 실행이면 말투 선택 화면으로 보낸다', async () => {
    routerReplace.mockClear();
    renderApp(<HomeScreen />, { firstRun: true });
    await vi.waitFor(() => expect(routerReplace).toHaveBeenCalledWith('/welcome'));
    expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument();
  });

  it('고른 말투로 인사한다', async () => {
    renderApp(<HomeScreen />, { settings: { dialect: 'chungcheong' } });
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('뭘 도와드릴까유?');
  });
});
