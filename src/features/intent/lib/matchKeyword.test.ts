import { describe, expect, it } from 'vitest';
import { matchKeyword } from '@/features/intent/lib/matchKeyword';

describe('PLAN.md 5-3 확인용 문장', () => {
  it.each([
    ['내일 병원 가', { kind: 'schedule' }],
    ['병원 예약 바꿔줘', { kind: 'proxyCall' }],
    ['고지서 내는 날 기억해줘', { kind: 'schedule' }],
    ['건강보험 고지서가 왔어', { kind: 'explain' }],
    ['건강보험료 얼마야?', { kind: 'topic', topic: 'health' }],
    ['딸한테 전화해줘', { kind: 'child' }],
    ['딸 생일 기억해줘', { kind: 'schedule' }],
  ])('"%s"', (text, expected) => {
    expect(matchKeyword(text)).toEqual(expected);
  });
});

describe('matchKeyword', () => {
  it.each([
    ['나 연금 얼마 나와?', { kind: 'topic', topic: 'pension' }],
    ['나중에 돈 나오는 거 궁금해', { kind: 'topic', topic: 'pension' }],
    ['세금 낼 거 있나', { kind: 'topic', topic: 'tax' }],
    ['이상한 문자가 왔어', { kind: 'explain' }],
    ['돈 보냈어 어떡해', { kind: 'emergency' }],
    ['링크 눌렀어', { kind: 'emergency' }],
    ['가슴이 아파', { kind: 'medical' }],
    ['남편이 쓰러졌어', { kind: 'medical' }],
    ['다음 주 화요일 10시에 치과 가', { kind: 'schedule' }],
    ['화요일 10시에 치과 가', { kind: 'schedule' }],
    ['오늘 뭐 있어?', { kind: 'schedule' }],
    ['치과 언제야', { kind: 'schedule' }],
    ['치과 지워줘', { kind: 'schedule' }],
    ['치과 수요일로 바꿔줘', { kind: 'schedule' }],
    ['미용실 예약해줘', { kind: 'proxyCall' }],
  ])('"%s"', (text, expected) => {
    expect(matchKeyword(text)).toEqual(expected);
  });

  it('"병원", "보험", "건강"만으로는 건강보험 안내를 열지 않는다', () => {
    expect(matchKeyword('병원')).toBeNull();
    expect(matchKeyword('보험')).toBeNull();
    expect(matchKeyword('건강')).toBeNull();
  });

  describe('우선순위', () => {
    it('몸이 위급함이 가장 먼저', () => {
      expect(matchKeyword('가슴이 아파서 돈 보냈어')).toEqual({ kind: 'medical' });
    });
    it('돈·링크 긴급이 일정보다 먼저', () => {
      expect(matchKeyword('문자에 있는 링크 눌렀어')).toEqual({ kind: 'emergency' });
    });
    it('이거 뭐야가 연금보다 먼저', () => {
      expect(matchKeyword('연금 준다는 문자')).toEqual({ kind: 'explain' });
    });
    it('세금이 자녀보다 먼저', () => {
      expect(matchKeyword('아들이 세금 물어보래')).toEqual({ kind: 'topic', topic: 'tax' });
    });
  });

  it('모르는 말이면 null', () => {
    expect(matchKeyword('오늘 날씨 어때')).toBeNull();
    expect(matchKeyword('   ')).toBeNull();
  });
});

describe('새 기능: 수상한 전화, 다시 말해줘, 약, 안부, 돋보기', () => {
  it.each([
    ['검찰이라고 전화가 왔어', { kind: 'scamCall' }],
    ['이상한 전화가 왔어', { kind: 'scamCall' }],
    ['아들 납치했다고 전화 왔어', { kind: 'scamCall' }],
    ['이상한 문자가 왔어', { kind: 'explain' }],
    ['검찰이라는데 돈 보냈어', { kind: 'emergency' }],
    ['아까 뭐라고 했지?', { kind: 'repeat' }],
    ['다시 말해줘', { kind: 'repeat' }],
    ['나 약 먹었나?', { kind: 'medicine' }],
    ['혈압약 먹었어?', { kind: 'medicine' }],
    ['매일 아침 8시에 혈압약 먹기 적어줘', { kind: 'schedule' }],
    ['딸한테 잘 지낸다고 보내줘', { kind: 'checkin' }],
    ['아들한테 안부 문자 보내', { kind: 'checkin' }],
    ['글씨가 작아서 안 보여', { kind: 'magnifier' }],
    ['돋보기', { kind: 'magnifier' }],
    ['딸한테 전화해줘', { kind: 'child' }],
  ])('"%s"', (text, expected) => {
    expect(matchKeyword(text)).toEqual(expected);
  });
});
