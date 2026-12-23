import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { EmergencyScreen as EmergencyPage } from '@/features/safety/components/EmergencyScreen';
import { AppProvider } from '@/store/app-state';

describe('이미 눌렀어요 (긴급 안내)', () => {
  it('저장값 없이 바로 보이고, 112·118 안내가 들어 있다', () => {
    render(
      <AppProvider>
        <EmergencyPage />
      </AppProvider>,
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('돈을 보내셨어요?');
    expect(screen.getByRole('link', { name: '네, 보냈어요' })).toHaveAttribute('href', '#sent');
    expect(screen.getByRole('link', { name: '아니에요' })).toHaveAttribute('href', '#not-sent');
    expect(screen.getByText('지금 바로 112에 전화하세요.')).toBeInTheDocument();
    expect(screen.getByText('보낸 은행에도 전화해서 막아 달라고 하세요.')).toBeInTheDocument();
    expect(screen.getByText('더 누르거나 적지 마세요.')).toBeInTheDocument();
    const hrefs = Array.from(document.querySelectorAll('a[href^="tel:"]')).map((a) => a.getAttribute('href'));
    expect(hrefs).toEqual(['tel:112', 'tel:118']);
  });
});
