import { Hydrated } from '@/components/layout/Hydrated';
import { MedicineScreen } from '@/features/medicine/components/MedicineScreen';

/** 약 먹기: 오늘 약을 드셨는지 */
export default function MedicinePage() {
  return (
    <Hydrated>
      <MedicineScreen />
    </Hydrated>
  );
}
