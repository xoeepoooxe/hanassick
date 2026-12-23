import type { Tone } from '@/components/ui/tone';
import type { TopicIconName } from '@/features/guide/components/TopicIcon';
import type { Topic } from '@/features/guide/types';

/**
 * 용건별 문구와 전화번호.
 * 새 용건은 여기에 항목을 추가하면 홈 버튼과 안내 화면이 자동으로 생긴다.
 *
 * TODO(출시 전): 공식 홈페이지에서 번호와 운영 시간을 다시 확인할 것.
 */
export type TopicContent = {
  id: Topic;
  /** 홈 버튼 이름 */
  name: string;
  /** 홈 버튼 아래 작은 설명 */
  homeDescription: string;
  /** 화면 위 작은 제목. 예) "연금 알아보기" */
  label: string;
  org: string;
  phone: string;
  /** 홈 버튼 아이콘과 색 */
  icon: TopicIconName;
  tone: Tone;
  confirm: { question: string; easier: string };
  call: { script: string; easier: string };
};

const pension: TopicContent = {
  id: 'pension',
  name: '연금',
  homeDescription: '얼마 나오는지 알아보기',
  label: '연금 알아보기',
  org: '국민연금공단',
  phone: '1355',
  icon: 'coin',
  tone: 'orange',
  confirm: {
    question: '국민연금이 얼마 나오는지 궁금하세요?',
    easier: '나중에 매달 받으실 국민연금이 얼마인지 전화로 알아보는 거예요.',
  },
  call: {
    script: '제 예상 연금액이 궁금해요',
    easier:
      '초록색 "전화 걸기"를 누르면 국민연금공단으로 전화가 걸려요. 사람이 받으면 위에 적힌 말을 그대로 읽어주세요.',
  },
};

const health: TopicContent = {
  id: 'health',
  name: '건강보험',
  homeDescription: '보험료 물어보기',
  label: '건강보험 알아보기',
  org: '국민건강보험공단',
  phone: '1577-1000',
  icon: 'heart',
  tone: 'green',
  confirm: {
    question: '건강보험료가 얼마인지 궁금하세요?',
    easier: '매달 내는 건강보험료가 얼마인지, 왜 그만큼 나왔는지 전화로 물어보는 거예요.',
  },
  call: {
    script: '제 건강보험료가 얼마인지 궁금해요',
    easier:
      '초록색 "전화 걸기"를 누르면 국민건강보험공단으로 전화가 걸려요. 사람이 받으면 위에 적힌 말을 그대로 읽어주세요.',
  },
};

const tax: TopicContent = {
  id: 'tax',
  name: '세금',
  homeDescription: '낼 세금 물어보기',
  label: '세금 알아보기',
  org: '국세상담센터',
  phone: '126',
  icon: 'receipt',
  tone: 'blue',
  confirm: {
    question: '내야 할 세금이 있는지 궁금하세요?',
    easier: '세금 내라는 종이를 받았거나, 낼 세금이 있는지 전화로 물어보는 거예요.',
  },
  call: {
    script: '제가 내야 할 세금이 있는지 궁금해요',
    easier:
      '초록색 "전화 걸기"를 누르면 국세상담센터로 전화가 걸려요. 사람이 받으면 위에 적힌 말을 그대로 읽어주세요.',
  },
};

export const TOPIC_CONTENT: Partial<Record<Topic, TopicContent>> = {
  pension,
  health,
  tax,
};

export const AVAILABLE_TOPICS: TopicContent[] = Object.values(TOPIC_CONTENT);

export function getTopic(id: string): TopicContent | null {
  return (TOPIC_CONTENT as Record<string, TopicContent | undefined>)[id] ?? null;
}
