/**
 * "아까 뭐라고 했지?"에 답하려고, 마지막으로 들려드린 안내 한 개를 기억한다.
 * 메모리에만 두고 휴대폰에 저장하지 않는다. 앱을 닫거나 새로고침하면 사라진다.
 */
export type LastSpoken = { text: string; path: string };

let last: LastSpoken | null = null;

export function getLastSpoken(): LastSpoken | null {
  return last;
}

export function rememberSpoken(text: string, path: string) {
  if (text.trim()) last = { text, path };
}

export function forgetSpoken() {
  last = null;
}
