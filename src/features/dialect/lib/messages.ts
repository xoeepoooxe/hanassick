import type { Dialect } from '@/features/dialect/types';

/**
 * 말투별 문구. 키마다 네 말투가 모두 있어야 한다(빠지면 타입 오류).
 *
 * - 돈, 개인정보, 사기 경고, 긴급 안내는 여기에 넣지 않는다. 모든 말투에서 표준어로 쓴다.
 * - 아래 사투리는 초안이다. TODO(출시 전): 그 지역 분에게 확인받을 것.
 */
type Line = Record<Dialect, string>;

export const DIALECT_LABEL: Record<Dialect, string> = {
  standard: '서울말',
  gyeongsang: '경상도 말',
  jeolla: '전라도 말',
  chungcheong: '충청도 말',
};

export const MESSAGES = {
  greeting: {
    standard: '안녕하세요. 이렇게 말씀드릴게요.',
    gyeongsang: '안녕하십니꺼. 이래 말씀드릴게예.',
    jeolla: '안녕하셨소잉. 이렇게 말씀드릴랑께요.',
    chungcheong: '안녕하세유. 이렇게 말씀드릴게유.',
  },
  homeTitle: {
    standard: '무엇을 도와드릴까요?',
    gyeongsang: '뭐 도와드릴까예?',
    jeolla: '뭣을 도와드리까잉?',
    chungcheong: '뭘 도와드릴까유?',
  },
  talkPrompt: {
    standard: '무엇이 필요하세요? 편하게 말씀하세요.',
    gyeongsang: '뭐가 필요하신데예? 편하게 말씀하이소.',
    jeolla: '뭣이 필요허신가요? 편허게 말씀허쇼잉.',
    chungcheong: '뭐가 필요하세유? 편하게 말씀하세유.',
  },
  notUnderstood: {
    standard: '제가 잘 못 알아들었어요. 아래에서 골라주세요.',
    gyeongsang: '제가 잘 못 알아들었네예. 아래에서 골라주이소.',
    jeolla: '지가 잘 못 알아들었어라. 아래서 골라주쇼잉.',
    chungcheong: '지가 잘 못 알아들었어유. 아래서 골라주세유.',
  },
  prepareQuestion: {
    standard: '전화로 물어보시면 돼요. 신분증이 옆에 있으세요?',
    gyeongsang: '전화로 물어보시면 됩니더. 신분증 옆에 있습니꺼?',
    jeolla: '전화로 물어보시믄 돼요. 신분증 옆에 있으신가요잉?',
    chungcheong: '전화로 물어보시면 돼유. 신분증 옆에 있으세유?',
  },
  waitQuestion: {
    standard: '천천히 찾아오세요.',
    gyeongsang: '천천히 찾아오이소.',
    jeolla: '천천히 찾아오쇼잉.',
    chungcheong: '천천히 찾아오세유.',
  },
  callQuestion: {
    standard: '아래 버튼을 누르고 이렇게 말씀하세요.',
    gyeongsang: '아래 단추 누르고 이래 말씀하이소.',
    jeolla: '아래 버튼 누르고 이렇게 말씀허쇼.',
    chungcheong: '아래 버튼 누르고 이렇게 말씀하세유.',
  },
  checkQuestion: {
    standard: '전화는 잘 하셨어요?',
    gyeongsang: '전화는 잘 하셨습니꺼?',
    jeolla: '전화는 잘 허셨어요잉?',
    chungcheong: '전화는 잘 하셨어유?',
  },
  failedLead: {
    standard: '잘못하신 거 아니에요.',
    gyeongsang: '잘못하신 거 아입니더.',
    jeolla: '잘못허신 거 아니어라.',
    chungcheong: '잘못하신 거 아니에유.',
  },
  failedQuestion: {
    standard: '다시 해볼까요?',
    gyeongsang: '다시 해볼까예?',
    jeolla: '다시 해볼께라?',
    chungcheong: '다시 해볼까유?',
  },
  doneQuestion: {
    standard: '다 끝났어요.',
    gyeongsang: '다 끝났습니더.',
    jeolla: '다 끝났어라.',
    chungcheong: '다 끝났어유.',
  },
  explainAsk: {
    standard: '우편물이나 문자를 보여주세요.',
    gyeongsang: '우편물이나 문자 좀 보여주이소.',
    jeolla: '우편물이나 문자 좀 보여주쇼잉.',
    chungcheong: '우편물이나 문자 좀 보여주세유.',
  },
  explainConfirm: {
    standard: '우편물이나 문자가 무슨 내용인지 궁금하세요?',
    gyeongsang: '우편물이나 문자가 무슨 내용인지 궁금하십니꺼?',
    jeolla: '우편물이나 문자가 뭔 내용인지 궁금허신가요?',
    chungcheong: '우편물이나 문자가 무슨 내용인지 궁금하세유?',
  },
  childConfirm: {
    standard: '자녀분께 전화할까요?',
    gyeongsang: '자녀분께 전화할까예?',
    jeolla: '자녀분께 전화헐께라?',
    chungcheong: '자녀분께 전화할까유?',
  },
  calendarConfirm: {
    standard: '이렇게 적을까요?',
    gyeongsang: '이래 적어둘까예?',
    jeolla: '이렇게 적어두까잉?',
    chungcheong: '이렇게 적어둘까유?',
  },
  calendarAsk: {
    standard: '달력에 적어둘까요?',
    gyeongsang: '달력에 적어둘까예?',
    jeolla: '달력에 적어두까잉?',
    chungcheong: '달력에 적어둘까유?',
  },
} satisfies Record<string, Line>;

export type MessageKey = keyof typeof MESSAGES;

export function message(key: MessageKey, dialect: Dialect): string {
  return MESSAGES[key][dialect];
}
