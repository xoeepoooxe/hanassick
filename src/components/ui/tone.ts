/** 용건별 색. 색만으로 구분하지 않고 언제나 아이콘·글자와 함께 쓴다. */
export type Tone = 'orange' | 'blue' | 'green' | 'amber' | 'rose' | 'violet' | 'red';

export const TONE_CHIP: Record<Tone, string> = {
  orange: 'bg-white text-brand',
  blue: 'bg-white text-sky',
  green: 'bg-white text-call',
  amber: 'bg-white text-warn',
  rose: 'bg-white text-rose',
  violet: 'bg-white text-violet',
  red: 'bg-white text-danger',
};
