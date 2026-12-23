'use client';

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { stopSpeaking } from '@/features/voice/hooks/useSpeak';

/** 브라우저 음성 인식(크롬, 사파리 등). 없는 브라우저도 많다. */
type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};
type RecognitionCtor = new () => Recognition;

function getCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const w = window as unknown as { SpeechRecognition?: RecognitionCtor; webkitSpeechRecognition?: RecognitionCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

const noop = () => () => {};

export type ListenStatus = 'idle' | 'listening' | 'denied' | 'error';

export function useListen(onFinal: (text: string) => void) {
  const supported = useSyncExternalStore(noop, () => getCtor() !== null, () => false);
  const [status, setStatus] = useState<ListenStatus>('idle');
  const [transcript, setTranscript] = useState('');
  const recRef = useRef<Recognition | null>(null);
  const finalRef = useRef('');
  const onFinalRef = useRef(onFinal);
  useEffect(() => {
    onFinalRef.current = onFinal;
  });

  const stop = useCallback(() => {
    recRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    const Ctor = getCtor();
    if (!Ctor) return;
    // 듣기를 시작하면 읽던 소리를 멈춘다.
    stopSpeaking();
    recRef.current?.abort();

    const rec = new Ctor();
    rec.lang = 'ko-KR';
    rec.interimResults = true;
    rec.continuous = false;
    rec.maxAlternatives = 1;
    finalRef.current = '';
    setTranscript('');

    rec.onresult = (e) => {
      let text = '';
      for (let i = 0; i < e.results.length; i++) text += e.results[i][0].transcript;
      setTranscript(text);
      const last = e.results[e.results.length - 1];
      if (last?.isFinal) finalRef.current = text;
    };
    rec.onerror = (e) => {
      setStatus(e.error === 'not-allowed' || e.error === 'service-not-allowed' ? 'denied' : 'error');
    };
    rec.onend = () => {
      recRef.current = null;
      setStatus((s) => (s === 'listening' ? 'idle' : s));
      const text = finalRef.current.trim();
      if (text) onFinalRef.current(text);
    };

    recRef.current = rec;
    setStatus('listening');
    try {
      rec.start();
    } catch {
      setStatus('error');
    }
  }, []);

  // 화면을 떠나면 듣기를 멈춘다.
  useEffect(() => () => recRef.current?.abort(), []);

  return { supported, status, transcript, start, stop };
}
