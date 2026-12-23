import { Hydrated } from '@/components/layout/Hydrated';
import { TalkFlow } from '@/features/talk/components/TalkFlow';

export default function TalkPage() {
  return (
    <Hydrated>
      <TalkFlow />
    </Hydrated>
  );
}
