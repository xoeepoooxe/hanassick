import type { Child } from '@/features/family/types';

const digits = (phone: string) => phone.replace(/[^0-9]/g, '');

export function telHref(phone: string): string {
  return `tel:${digits(phone)}`;
}

/** 문자 앱을 글이 적힌 채로 연다. 보내기는 어르신이 직접 누른다. (`?&`는 아이폰·안드로이드 둘 다 읽는다) */
export function smsHref(phone: string, body: string): string {
  return `sms:${digits(phone)}?&body=${encodeURIComponent(body)}`;
}

const RELATIONS = ['큰딸', '작은딸', '막내딸', '큰아들', '작은아들', '막내아들', '막내', '딸', '아들', '며느리', '사위', '손자', '손녀'];

/**
 * "아들한테 전화해줘"에서 누구를 말하는지 찾는다.
 * - 부르는 이름의 한 낱말("딸 민지" → "민지")이 말에 들어 있거나
 * - 말에 든 관계 낱말("아들")이 부르는 이름에 들어 있으면 그 자녀.
 */
export function matchChildren(text: string, children: Child[]): Child[] {
  const t = text.replace(/\s/g, '');
  const found = RELATIONS.filter((r) => t.includes(r));
  // "큰아들"이라고 했으면 그 안의 "아들"은 따로 세지 않는다.
  const said = found.filter((r) => !found.some((o) => o !== r && o.includes(r)));
  return children.filter((c) => {
    const tokens = c.name.split(/\s+/).filter((w) => w.length >= 2 || RELATIONS.includes(w));
    if (tokens.some((w) => t.includes(w))) return true;
    return said.some((r) => c.name.replace(/\s/g, '').includes(r));
  });
}
