import type { StepId } from '@/features/guide/types';

/**
 * 모든 용건에 공통으로 쓰는 단계 문구(버튼, 쉬운 설명).
 * 질문처럼 말투를 타는 문장은 dialect/messages.ts에 있다.
 */
export const STEP_COPY = {
  prepare: {
    yes: '있어요',
    no: '찾아올게요',
    easier:
      '주민등록증이나 운전면허증을 말해요. 전화로 물어볼 때 본인이 맞는지 확인하느라 필요할 수 있어요.',
  },
  wait: {
    body: '이 화면은 그대로 기다려요. 다른 일을 하고 오셔도 괜찮아요.',
    yes: '찾았어요',
    easier: '신분증을 찾으시면 "찾았어요"를 누르세요. 서두르지 않으셔도 돼요.',
  },
  call: {
    scriptLabel: '이렇게 말씀하세요',
    notice: '물어보기만 하는 전화예요. 통화료는 나올 수 있어요.',
    no: '통화 끝났어요',
  },
  check: {
    yes: '네',
    no: '잘 안 됐어요',
    easier:
      '궁금한 걸 들으셨으면 "네"를 누르세요. 연결이 안 됐거나 잘 모르겠으면 "잘 안 됐어요"를 누르세요.',
  },
  failed: {
    body: '전화가 몰리면 연결이 잘 안 될 때가 있어요.',
    yes: '다시 해볼게요',
    easier: '"다시 해볼게요"를 누르면 전화 거는 화면으로 돌아가요.',
  },
  done: {
    body: '궁금한 게 또 생기면 언제든 다시 오세요.',
    yes: '처음으로',
  },
  confirm: {
    yes: '네, 맞아요',
    no: '아니에요',
  },
} as const;

export const COMMON_COPY = {
  unsure: '잘 모르겠어요',
  easierTitle: '쉽게 말씀드릴게요',
  askChildTitle: '자녀분께 물어볼까요?',
  askChildBody: '혼자 하기 어려우면 전화로 물어보셔도 괜찮아요.',
  home: '처음으로',
} as const;

/** 홈의 "하던 일 이어서 하기"에 보여줄 짧은 설명 */
export const STEP_RESUME_LABEL: Record<StepId, string> = {
  confirm: '처음부터',
  prepare: '신분증 확인',
  wait: '신분증 찾는 중',
  call: '전화하기',
  check: '통화 결과 확인',
  failed: '다시 해보기',
  done: '끝남',
};
