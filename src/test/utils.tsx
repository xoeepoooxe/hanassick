import type { ReactNode } from 'react';
import { render } from '@testing-library/react';
import { vi } from 'vitest';
import { AppShell } from '@/components/layout/AppShell';
import { Hydrated } from '@/components/layout/Hydrated';
import { DEFAULT_SETTINGS, type Settings } from '@/features/settings/types';
import { STORAGE_KEYS } from '@/lib/storage/keys';
import { AppProvider } from '@/store/app-state';

export const routerPush = vi.fn();
export const routerReplace = vi.fn();

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: routerPush, replace: routerReplace, back: vi.fn(), prefetch: vi.fn() }),
  usePathname: () => '/guide/pension',
  notFound: () => {
    throw new Error('notFound');
  },
}));

type Options = {
  /** true면 저장된 설정이 없는 첫 실행 상태 */
  firstRun?: boolean;
  settings?: Partial<Settings>;
};

export function seedSettings(settings: Partial<Settings> = {}) {
  localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify({ ...DEFAULT_SETTINGS, ...settings }));
}

export function renderApp(ui: ReactNode, { firstRun = false, settings }: Options = {}) {
  if (!firstRun && localStorage.getItem(STORAGE_KEYS.settings) === null) seedSettings(settings);
  return render(
    <AppProvider>
      <AppShell>
        <Hydrated>{ui}</Hydrated>
      </AppShell>
    </AppProvider>,
  );
}
