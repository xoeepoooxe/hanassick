import type { Intent } from '@/features/intent/types';

type Rule = { intent: Intent; test: (t: string) => boolean };

const has = (...words: string[]) => (t: string) => words.some((w) => t.includes(w));

const DATE_WORD = /오늘|내일|낼|모레|글피|[월화수목금토일]요일|\d+일|며칠|다음주|담주|이번주|다음달/;
const DATE_VERB = /가$|가요|간다|갈거|가야|만나|있어|있다|있음|바꿔|옮겨|미뤄/;

/**
 * 우선순위 순서. 여러 개가 맞으면 위에 있는 것을 고른다. (PLAN.md 5-3 알아듣는 순서)
 * 띄어쓰기를 지우고 비교한다.
 *
 * "병원", "건강", "보험"만으로는 건강보험 안내를 열지 않는다.
 * "내일 병원 가"는 일정이고, "병원 예약 바꿔줘"는 대신 전화다.
 */
const RULES: Rule[] = [
  { intent: { kind: 'medical' }, test: has('숨이안쉬', '숨을못쉬', '숨이안쉬어', '가슴이아파', '쓰러졌', '119') },
  {
    intent: { kind: 'emergency' },
    test: has('돈보냈', '돈을보냈', '송금했', '입금했', '이체했', '링크눌렀', '링크를눌렀', '주소눌렀', '이미눌렀'),
  },
  {
    intent: { kind: 'scamCall' },
    test: has(
      '검찰', '검사라고', '경찰이라고', '경찰청이라고', '금감원', '금융감독원', '수사관',
      '보이스피싱', '사기전화', '이상한전화', '수상한전화', '모르는번호로전화', '납치', '안전계좌', '대출해준다',
    ),
  },
  { intent: { kind: 'repeat' }, test: has('뭐라고했', '뭐라캤', '다시말해', '방금뭐', '아까뭐라', '한번더말', '다시한번말') },
  { intent: { kind: 'medicine' }, test: has('약먹었', '약을먹었', '약드셨', '약챙겼', '약먹은', '약은먹었') },
  {
    intent: { kind: 'schedule' },
    test: has('기억해', '적어줘', '적어둬', '일정', '약속', '달력', '언제야', '몇시야', '지워', '삭제'),
  },
  { intent: { kind: 'proxyCall' }, test: has('예약해', '예약잡아', '예약바꿔', '예약취소', '전화해서') },
  { intent: { kind: 'checkin' }, test: has('안부', '잘지낸다고', '잘있다고', '잘지낸다', '문자보내') },
  { intent: { kind: 'magnifier' }, test: has('돋보기', '글씨가작', '글자가작', '글씨가안보', '글자가안보', '크게보여', '확대') },
  { intent: { kind: 'explain' }, test: has('문자', '우편', '고지서', '사기', '피싱', '택배', '편지') },
  { intent: { kind: 'schedule' }, test: (t) => DATE_WORD.test(t) && DATE_VERB.test(t) },
  { intent: { kind: 'schedule' }, test: has('뭐있어', '뭐가있어') },
  { intent: { kind: 'topic', topic: 'pension' }, test: has('연금', '노후', '나중에돈나오는') },
  { intent: { kind: 'topic', topic: 'health' }, test: has('건강보험', '보험료') },
  { intent: { kind: 'topic', topic: 'tax' }, test: has('세금', '국세청', '홈택스', '연말정산') },
  { intent: { kind: 'child' }, test: has('딸', '아들', '자식', '자녀', '며느리', '사위') },
];

function normalize(text: string): string {
  return text.replace(/[\s.,!?~"'·]/g, '').toLowerCase();
}

export function matchKeyword(text: string): Intent | null {
  const t = normalize(text);
  if (!t) return null;
  return RULES.find((r) => r.test(t))?.intent ?? null;
}
