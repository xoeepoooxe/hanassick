import { Hydrated } from '@/components/layout/Hydrated';
import { WelcomeScreen } from '@/features/dialect/components/WelcomeScreen';

export default function WelcomePage() {
  return (
    <Hydrated>
      <WelcomeScreen />
    </Hydrated>
  );
}
