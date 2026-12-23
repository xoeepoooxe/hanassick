import type { Metadata } from 'next';
import { EmergencyScreen } from '@/features/safety/components/EmergencyScreen';

export const metadata: Metadata = { title: '긴급 안내 · 하나씩' };

/** 저장값·AI 없이 바로 보이는 화면(인터넷이 끊겨도 서비스 워커 캐시로 보인다) */
export default function Page() {
  return <EmergencyScreen />;
}
