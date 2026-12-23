import { Hydrated } from '@/components/layout/Hydrated';
import { CallChildScreen } from '@/features/family/components/CallChildScreen';

/** 자녀가 여럿일 때 누구에게 걸지 고른다 */
export default function CallChildPage() {
  return (
    <Hydrated>
      <CallChildScreen />
    </Hydrated>
  );
}
