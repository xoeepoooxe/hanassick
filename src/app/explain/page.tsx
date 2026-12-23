import { Hydrated } from '@/components/layout/Hydrated';
import { ExplainFlow } from '@/features/explain/components/ExplainFlow';

export default function ExplainPage() {
  return (
    <Hydrated>
      <ExplainFlow />
    </Hydrated>
  );
}
