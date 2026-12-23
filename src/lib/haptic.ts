/**
 * 짧은 떨림. 안드로이드 크롬만 되고, 아이폰·소리 끈 휴대폰에서는 아무 일도 없다.
 * 해냈을 때와 중요한 버튼에만 쓴다. 모든 버튼에 쓰면 오히려 거슬린다.
 */
export function haptic(kind: 'tap' | 'success' = 'tap') {
  try {
    if (typeof navigator === 'undefined' || !('vibrate' in navigator)) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    navigator.vibrate(kind === 'success' ? [12, 60, 18] : 8);
  } catch {
    // 막혀 있으면 조용히 넘어간다.
  }
}
