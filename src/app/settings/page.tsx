import { Suspense } from 'react';
import { Hydrated } from '@/components/layout/Hydrated';
import { SettingsForm } from '@/features/settings/components/SettingsForm';

async function SettingsRoute({ searchParams }: { searchParams: PageProps<'/settings'>['searchParams'] }) {
  const { need } = await searchParams;
  return (
    <Hydrated>
      <SettingsForm needChild={need === 'child'} />
    </Hydrated>
  );
}

export default function SettingsPage({ searchParams }: PageProps<'/settings'>) {
  return (
    <Suspense fallback={null}>
      <SettingsRoute searchParams={searchParams} />
    </Suspense>
  );
}
