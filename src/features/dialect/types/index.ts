export const DIALECTS = ['standard', 'gyeongsang', 'jeolla', 'chungcheong'] as const;
export type Dialect = (typeof DIALECTS)[number];
