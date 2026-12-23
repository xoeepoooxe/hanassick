import type { Topic } from '@/features/guide/types';

/** 말하기에서 알아들은 용건 */
export type Intent =
  | { kind: 'medical' } // 몸이 위급함 → 119
  | { kind: 'emergency' } // 돈·링크 긴급 → 긴급 안내
  | { kind: 'scamCall' } // 수상한 전화 → 끊으세요
  | { kind: 'repeat' } // 방금 그거 다시
  | { kind: 'medicine' } // 약 먹었나?
  | { kind: 'checkin' } // 안부 보내기
  | { kind: 'magnifier' } // 돋보기
  | { kind: 'schedule' } // 달력
  | { kind: 'proxyCall' } // 대신 전화 (2차 출시)
  | { kind: 'explain' }
  | { kind: 'topic'; topic: Topic }
  | { kind: 'child' };
