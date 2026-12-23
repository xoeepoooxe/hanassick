import { Hydrated } from '@/components/layout/Hydrated';
import { HomeScreen } from '@/features/home/components/HomeScreen';

export default function Home() {
  return (
    <Hydrated>
      <HomeScreen />
    </Hydrated>
  );
}
