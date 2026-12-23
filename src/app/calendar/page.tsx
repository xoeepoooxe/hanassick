import { Suspense } from 'react';
import { Hydrated } from '@/components/layout/Hydrated';
import { CalendarScreen } from '@/features/calendar/components/CalendarScreen';

async function CalendarRoute({ searchParams }: { searchParams: PageProps<'/calendar'>['searchParams'] }) {
  const { q } = await searchParams;
  const query = typeof q === 'string' && q.trim() ? q.trim() : null;
  return (
    <Hydrated>
      {/* 말하기에서 새 부탁이 오면 처음부터 다시 */}
      <CalendarScreen key={query ?? ''} initialQuery={query} />
    </Hydrated>
  );
}

/** 달력: 말로 적는 비서 수첩 (PLAN.md 5-8) */
export default function CalendarPage({ searchParams }: PageProps<'/calendar'>) {
  return (
    <Suspense fallback={null}>
      <CalendarRoute searchParams={searchParams} />
    </Suspense>
  );
}
