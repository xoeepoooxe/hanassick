import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderApp, routerPush } from '@/test/utils';
import { SettingsForm } from '@/features/settings/components/SettingsForm';
import { STORAGE_KEYS } from '@/lib/storage/keys';

describe('자녀용 설정', () => {
  it('번호가 없어서 왔다가 넣으면, 홈으로 바로 넘기지 않고 저장했어요 화면을 보여준다', async () => {
    routerPush.mockClear();
    renderApp(<SettingsForm needChild />);
    const [name, phone] = await screen.findAllByRole('textbox');
    await userEvent.type(name, '딸 민지');
    await userEvent.type(phone, '010-1234-5678');
    await userEvent.click(screen.getByRole('button', { name: '저장하기' }));
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('저장했어요.');
    expect(routerPush).not.toHaveBeenCalled();
    expect(within(screen.getByTestId('answers')).getByRole('link', { name: '처음으로' })).toHaveAttribute('href', '/');
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.settings)!).children).toEqual([{ name: '딸 민지', phone: '010-1234-5678' }]);
  });

  it('자녀를 3명까지 넣을 수 있다', async () => {
    renderApp(<SettingsForm needChild={false} />);
    await userEvent.click(await screen.findByRole('button', { name: '+ 한 명 더 넣기' }));
    await userEvent.click(screen.getByRole('button', { name: '+ 한 명 더 넣기' }));
    expect(screen.queryByRole('button', { name: '+ 한 명 더 넣기' })).not.toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: '빼기' })).toHaveLength(3);
  });
});
