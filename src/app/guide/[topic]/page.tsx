import { notFound } from 'next/navigation';
import { Hydrated } from '@/components/layout/Hydrated';
import { GuideFlow } from '@/features/guide/components/GuideFlow';
import { AVAILABLE_TOPICS, getTopic } from '@/features/guide/lib/topics';

// 용건은 topics.ts에 있는 것만. 빌드 때 미리 만들고, 없는 용건은 404.
export function generateStaticParams() {
  return AVAILABLE_TOPICS.map((t) => ({ topic: t.id }));
}

export default async function GuidePage({ params }: PageProps<'/guide/[topic]'>) {
  const { topic } = await params;
  const content = getTopic(topic);
  if (!content) notFound();
  return (
    <Hydrated>
      <GuideFlow topic={content.id} />
    </Hydrated>
  );
}
