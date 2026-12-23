'use client';

import { useCallback, useEffect, useSyncExternalStore } from 'react';
import { useSettings } from '@/features/settings/queries/useSettings';

/**
 * 안내를 소리로 읽어준다.
 * 지금은 브라우저 speechSynthesis(표준어 억양)를 쓴다.
 * 나중에 사투리 녹음 파일로 바꿀 때는 이 파일 안만 고치면 된다.
 */

let activated = false;
const listeners = new Set<() => void>();

/** 사용자가 화면을 한 번 누른 뒤부터 소리를 낸다. */
function onFirstInteraction() {
  if (activated) return;
  activated = true;
  listeners.forEach((l) => l());
}
if (typeof window !== 'undefined') {
  window.addEventListener('pointerdown', onFirstInteraction, { once: true, capture: true });
  window.addEventListener('keydown', onFirstInteraction, { once: true, capture: true });
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
}

export function stopSpeaking() {
  if (isSpeechSupported()) window.speechSynthesis.cancel();
}

function pickKoreanVoice(): SpeechSynthesisVoice | undefined {
  return window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith('ko'));
}

function speakNow(text: string) {
  if (!isSpeechSupported() || !text.trim()) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'ko-KR';
  u.rate = 0.9; // 조금 천천히
  const voice = pickKoreanVoice();
  if (voice) u.voice = voice;
  synth.speak(u);
}

export function useSpeak() {
  const { soundOn } = useSettings().settings;
  const userActivated = useSyncExternalStore(subscribe, () => activated, () => false);
  const supported = useSyncExternalStore(subscribe, isSpeechSupported, () => false);

  /** 사용자가 직접 누른 "다시 듣기". 소리 끄기 설정과 상관없이 읽는다. */
  const replay = useCallback((text: string) => {
    onFirstInteraction();
    speakNow(text);
  }, []);

  /** 화면이 바뀔 때 자동으로 읽기. 소리를 켰고, 한 번 누른 뒤에만. */
  const autoSpeak = useCallback(
    (text: string) => {
      if (soundOn && activated) speakNow(text);
    },
    [soundOn],
  );

  return { supported, userActivated, replay, autoSpeak, stop: stopSpeaking };
}

/** 화면에 보이는 안내를 자동으로 읽어준다. 화면이 사라지면 멈춘다. */
export function useAutoSpeak(text: string) {
  const { autoSpeak } = useSpeak();
  useEffect(() => {
    autoSpeak(text);
    return () => stopSpeaking();
  }, [text, autoSpeak]);
}
