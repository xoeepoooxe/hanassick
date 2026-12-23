import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderApp } from '@/test/utils';
import { toKey } from '@/features/calendar/lib/dates';
import { MedicineScreen } from '@/features/medicine/components/MedicineScreen';
import { resetTakenCache } from '@/features/medicine/queries/useMedicine';
import { STORAGE_KEYS } from '@/lib/storage/keys';

const today = toKey(new Date());

beforeEach(() => resetTakenCache());

describe('약 먹기', () => {
  it('약 일정이 없으면 달력에 적는 법을 알려준다', async () => {
    renderApp(<MedicineScreen />);
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('오늘 드실 약이 달력에 없어요.');
  });

  it('먹었어요를 누르면 몇 시에 먹었는지 보여주고, 잘못 눌렀으면 되돌린다', async () => {
    localStorage.setItem(
      STORAGE_KEYS.events,
      JSON.stringify([
        { id: 'a', title: '혈압약', date: today, time: { hour: 8, minute: 0 }, repeat: 'daily', exceptions: [], amount: null },
        { id: 'b', title: '친구 약속', date: today, time: { hour: 12, minute: 0 }, repeat: 'none', exceptions: [], amount: null },
      ]),
    );
    renderApp(<MedicineScreen />);
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('오늘 약 1개 중 0개 드셨어요.');
    expect(screen.queryByText('친구 약속')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '혈압약을 먹었어요' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('오늘 약은 다 드셨어요.');
    expect(screen.getByText(/에 드셨어요$/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: '잘못 눌렀어요' }));
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('오늘 약 1개 중 0개 드셨어요.');
  });
});
