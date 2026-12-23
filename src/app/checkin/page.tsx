import { Hydrated } from '@/components/layout/Hydrated';
import { CheckinScreen } from '@/features/family/components/CheckinScreen';

/** 안부 보내기: 잘 지낸다는 문자를 자녀에게 */
export default function CheckinPage() {
  return (
    <Hydrated>
      <CheckinScreen />
    </Hydrated>
  );
}
