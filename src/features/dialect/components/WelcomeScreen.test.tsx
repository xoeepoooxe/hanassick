import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderApp, routerPush } from '@/test/utils';
import { WelcomeScreen } from '@/features/dialect/components/WelcomeScreen';
import { readSettings } from '@/features/settings/api/settingsStorage';
import { STORAGE_KEYS } from '@/lib/storage/keys';

describe('말투 선택', () => {
  it('첫 실행: 고르면 인사말을 보여주고, 이걸로 할게요를 누르면 저장하고 홈으로', async () => {
    routerPush.mockClear();
    renderApp(<WelcomeScreen />, { firstRun: true });
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('어떤 말투가 편하세요?');
    expect(screen.getAllByRole('radio')).toHaveLength(4);
    expect(screen.queryByRole('button', { name: '이걸로 할게요' })).not.toBeInTheDocument();
    // 고르기 전에는 설정을 저장하지 않는다
    expect(localStorage.getItem(STORAGE_KEYS.settings)).toBeNull();

    await userEvent.click(screen.getByRole('radio', { name: /경상도 말/ }));
    expect(screen.getByText(/안녕하십니꺼/)).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: '이걸로 할게요' }));
    expect(routerPush).toHaveBeenCalledWith('/');
    expect(readSettings().dialect).toBe('gyeongsang');
  });

  it('말투 바꾸기: 지금 말투가 골라져 있다', async () => {
    renderApp(<WelcomeScreen />, { settings: { dialect: 'jeolla' } });
    expect(await screen.findByRole('radio', { name: /전라도 말/ })).toHaveAttribute('aria-checked', 'true');
  });
});
