import { describe, expect, it } from 'vitest';
import { matchChildren, smsHref } from '@/features/family/lib/children';

const kids = [
  { name: '딸 민지', phone: '010-1111-2222' },
  { name: '큰아들', phone: '010-3333-4444' },
  { name: '작은아들 준호', phone: '010-5555-6666' },
];

describe('누구에게 거는지 찾기', () => {
  it.each([
    ['딸한테 전화해줘', ['딸 민지']],
    ['민지한테 전화', ['딸 민지']],
    ['큰아들한테 전화', ['큰아들']],
    ['준호 전화', ['작은아들 준호']],
    ['아들한테 전화', ['큰아들', '작은아들 준호']],
    ['자식한테 전화', []],
  ])('"%s"', (text, names) => {
    expect(matchChildren(text, kids).map((c) => c.name)).toEqual(names);
  });
});

it('문자 창 주소에 글을 담는다', () => {
  expect(smsHref('010-1111-2222', '잘 지내요')).toBe(`sms:01011112222?&body=${encodeURIComponent('잘 지내요')}`);
});
