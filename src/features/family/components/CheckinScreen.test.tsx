import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderApp } from '@/test/utils';
import { CheckinScreen } from '@/features/family/components/CheckinScreen';

describe('안부 보내기', () => {
  it('자녀 번호가 없으면 넣는 화면으로 안내한다', async () => {
    renderApp(<CheckinScreen />);
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('자녀 번호가 아직 없어요.');
  });

  it('고른 말을 담아 자녀마다 문자 창을 연다(보내기는 직접)', async () => {
    renderApp(<CheckinScreen />, {
      settings: { children: [{ name: '딸 민지', phone: '010-1234-5678' }, { name: '큰아들', phone: '010-2222-3333' }] },
    });
    await userEvent.click(await screen.findByRole('radio', { name: /밥 잘 먹었어요/ }));
    const link = screen.getByRole('link', { name: /큰아들에게 보내기/ });
    expect(link.getAttribute('href')).toBe(`sms:01022223333?&body=${encodeURIComponent('밥 잘 먹었어요 🍚')}`);
    expect(screen.getByRole('link', { name: /딸 민지에게 보내기/ })).toBeInTheDocument();
  });
});
