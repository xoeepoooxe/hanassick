import { CoinIcon, HeartPulseIcon, ReceiptIcon } from '@/components/ui/icons';

export type TopicIconName = 'coin' | 'heart' | 'receipt';

const ICONS = { coin: CoinIcon, heart: HeartPulseIcon, receipt: ReceiptIcon } as const;

export function TopicIcon({ name, className }: { name: TopicIconName; className?: string }) {
  const Icon = ICONS[name];
  return <Icon className={className} />;
}
