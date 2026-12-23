import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderApp } from '@/test/utils';
import { CalendarScreen } from '@/features/calendar/components/CalendarScreen';
import { addDays, toKey } from '@/features/calendar/lib/dates';
import type { CalendarEvent } from '@/features/calendar/types';
import { STORAGE_KEYS } from '@/lib/storage/keys';

const today = toKey(new Date());
const tomorrow = addDays(today, 1);

function seed(events: Partial<CalendarEvent>[]) {
  localStorage.setItem(
    STORAGE_KEYS.events,
    JSON.stringify(
      events.map((e, i) => ({ id: `e${i}`, title: '치과', date: tomorrow, time: null, repeat: 'none', exceptions: [], amount: null, ...e })),
    ),
  );
}
const stored = (): CalendarEvent[] => JSON.parse(localStorage.getItem(STORAGE_KEYS.events) ?? '[]');
const h1 = () => screen.findByRole('heading', { level: 1 });

describe('달력', () => {
  it('일정이 없으면 비어 있다고 하고 적는 버튼을 보여준다', async () => {
    renderApp(<CalendarScreen initialQuery={null} />);
    expect(await h1()).toHaveTextContent('다가오는 일정');
    expect(screen.getByText(/적힌 일정이 없어요/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /말로 적기/ })).toHaveAttribute('href', '/talk');
    expect(screen.getByRole('button', { name: '화면에서 적기' })).toBeInTheDocument();
  });

  it('말로 한 일정을 확인한 뒤에만 적는다', async () => {
    renderApp(<CalendarScreen initialQuery="내일 오후 3시에 치과 가" />);
    expect(await h1()).toHaveTextContent('이렇게 적을까요?');
    expect(stored()).toHaveLength(0);
    await userEvent.click(screen.getByRole('button', { name: '네, 적어주세요' }));
    expect(await h1()).toHaveTextContent('적었어요.');
    expect(screen.getByText(/아직 미리 알려드리지는 못해요/)).toBeInTheDocument();
    expect(stored()).toMatchObject([{ title: '치과', date: tomorrow, time: { hour: 15, minute: 0 } }]);
  });

  it('되풀이 일정은 목록에 한 번만 나온다', async () => {
    seed([{ title: '혈압약 먹기', date: today, repeat: 'daily' }]);
    renderApp(<CalendarScreen initialQuery={null} />);
    await h1();
    expect(screen.getAllByRole('button', { name: /혈압약 먹기/ })).toHaveLength(1);
  });

  it('목록에서 일정을 눌러 지우고 되돌릴 수 있다', async () => {
    seed([{ title: '치과' }]);
    renderApp(<CalendarScreen initialQuery={null} />);
    await userEvent.click(await screen.findByRole('button', { name: /치과/ }));
    expect(await h1()).toHaveTextContent('치과');
    await userEvent.click(screen.getByRole('button', { name: '지우기' }));
    await userEvent.click(await screen.findByRole('button', { name: '네, 지워주세요' }));
    expect(stored()).toHaveLength(0);
    await userEvent.click(await screen.findByRole('button', { name: '되돌리기' }));
    expect(stored()).toHaveLength(1);
  });

  it('같은 이름 일정이 여럿이면 어느 것인지 묻는다', async () => {
    seed([{ title: '치과' }, { title: '치과', date: addDays(today, 8) }]);
    renderApp(<CalendarScreen initialQuery="치과 일정 지워줘" />);
    expect(await h1()).toHaveTextContent('어느 치과 일정인가요?');
  });

  it('없는 일정을 바꾸라고 하면 적힌 게 없다고 한다', async () => {
    renderApp(<CalendarScreen initialQuery="치과 일정 지워줘" />);
    expect(await h1()).toHaveTextContent('적힌 치과가 없어요.');
  });

  it('"내일 뭐 있어"에는 그날 일정을 알려준다', async () => {
    seed([{ title: '치과', time: { hour: 10, minute: 0 } }]);
    renderApp(<CalendarScreen initialQuery="내일 뭐 있어" />);
    expect(await h1()).toHaveTextContent('내일 일정은 1개예요.');
    expect(screen.getByRole('button', { name: /치과/ })).toBeInTheDocument();
  });

  it('한 달 보기에서 날짜를 누르면 그날 일정을 보여준다', async () => {
    seed([{ title: '치과', date: today }]);
    renderApp(<CalendarScreen initialQuery={null} />);
    await userEvent.click(await screen.findByRole('tab', { name: '한 달 보기' }));
    expect(screen.getByRole('button', { name: /일정 1개/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /치과/ })).toBeInTheDocument();
  });
});
