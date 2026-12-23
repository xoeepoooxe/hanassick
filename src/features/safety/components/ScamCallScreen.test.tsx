import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ScamCallScreen as ScamCallPage } from '@/features/safety/components/ScamCallScreen';
import { AppProvider } from '@/store/app-state';

describe('수상한 전화', () => {
  it('끊으라고 먼저 말하고, 공식 번호(112)만 보여준다', () => {
    render(
      <AppProvider>
        <ScamCallPage />
      </AppProvider>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('지금 전화를 끊으세요.');
    const tels = screen.getAllByRole('link').map((a) => a.getAttribute('href')).filter((h) => h?.startsWith('tel:'));
    expect(tels).toEqual(['tel:112']);
    expect(screen.getByRole('link', { name: /이미 돈을 보냈어요/ })).toHaveAttribute('href', '/emergency');
    expect(document.body.textContent).not.toMatch(/안전해요/);
  });
});
