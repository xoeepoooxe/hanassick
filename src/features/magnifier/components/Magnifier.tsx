'use client';

import { useEffect, useRef, useState } from 'react';
import { ReplayButton } from '@/components/screen/ReplayButton';
import { BigButton } from '@/components/ui/BigButton';
import { CameraIcon, MagnifierIcon, PauseIcon, SunIcon } from '@/components/ui/icons';
import { useAutoSpeak } from '@/features/voice/hooks/useSpeak';

type Status = 'idle' | 'starting' | 'live' | 'denied' | 'unsupported';
const ZOOMS = [2, 3, 4] as const;


/**
 * 돋보기: 카메라로 작은 글씨를 크게 본다.
 * 사진을 찍거나 저장하지 않는다. 화면을 떠나면 카메라를 끈다.
 */
export function Magnifier() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [status, setStatus] = useState<Status>('idle');
  const [zoom, setZoom] = useState<(typeof ZOOMS)[number]>(2);
  const [bright, setBright] = useState(false);
  const [torch, setTorch] = useState(false);
  const [paused, setPaused] = useState(false);

  const stop = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
  };
  useEffect(() => stop, []);

  const start = async () => {
    if (!navigator.mediaDevices?.getUserMedia) return setStatus('unsupported');
    setStatus('starting');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1920 }, height: { ideal: 1080 } },
        audio: false,
      });
      streamRef.current = stream;
      // 손전등(torch)은 일부 안드로이드만 알려준다.
      const caps = stream.getVideoTracks()[0]?.getCapabilities?.() as { torch?: boolean } | undefined;
      setTorch(Boolean(caps?.torch));
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
      setStatus('live');
    } catch {
      setStatus('denied');
    }
  };

  const toggleBright = async () => {
    const next = !bright;
    setBright(next);
    // 손전등을 켤 수 있는 휴대폰이면 켜고, 아니면 화면만 밝게 한다.
    const track = streamRef.current?.getVideoTracks()[0];
    if (torch && track) {
      await track.applyConstraints({ advanced: [{ torch: next } as MediaTrackConstraintSet] }).catch(() => {});
    }
  };

  const togglePause = () => {
    const v = videoRef.current;
    if (!v) return;
    if (paused) void v.play();
    else v.pause();
    setPaused(!paused);
  };

  const question =
    status === 'denied'
      ? '카메라를 쓸 수 없어요.'
      : status === 'unsupported'
        ? '이 휴대폰에서는 돋보기를 쓸 수 없어요.'
        : status === 'live'
          ? '보고 싶은 글씨에 휴대폰을 대세요.'
          : '작은 글씨를 크게 보여드려요.';
  const extra =
    status === 'denied'
      ? '잘못하신 거 아니에요. 카메라를 허락하지 않으면 쓸 수 없어요. 자녀분께 도와달라고 하세요.'
      : status === 'idle'
        ? '사진은 찍지도, 저장하지도 않아요.'
        : '';
  useAutoSpeak(`${question} ${extra}`);

  const ctl = (on: boolean) =>
    `flex min-h-16 flex-1 items-center justify-center gap-[6px] rounded-[16px] px-[8px] text-body font-bold focus-ring ${
      on ? 'bg-brand text-white' : 'bg-soft text-ink'
    }`;

  return (
    <section className="flex flex-1 flex-col gap-[18px]" aria-labelledby="mag-title">
      <div className="flex flex-col gap-[10px]">
        <p className="text-body-sm font-bold text-brand-ink">돋보기</p>
        <h1 id="mag-title" className="text-question font-extrabold leading-tight tracking-[-0.03em]">
          {question}
        </h1>
        {extra ? <p className="text-body text-ink-soft">{extra}</p> : null}
        <ReplayButton text={`${question} ${extra}`} />
      </div>

      <div
        className={`relative overflow-hidden rounded-[22px] bg-ink ${status === 'live' || status === 'starting' ? 'block' : 'hidden'}`}
        style={{ height: '58vh' }}
      >
        <video
          ref={videoRef}
          playsInline
          muted
          aria-label="카메라 화면"
          className="size-full object-cover transition-transform"
          style={{ transform: `scale(${zoom})`, filter: bright && !torch ? 'brightness(1.5) contrast(1.15)' : undefined }}
        />
        {paused ? (
          <span className="absolute top-[12px] left-[12px] rounded-full bg-white px-[12px] py-[4px] text-body-sm font-bold">멈춤</span>
        ) : null}
      </div>

      {status === 'live' ? (
        <div className="flex flex-col gap-[10px]">
          <div className="flex gap-[8px]" role="group" aria-label="크게 보기">
            {ZOOMS.map((z) => (
              <button key={z} type="button" aria-pressed={zoom === z} className={ctl(zoom === z)} onClick={() => setZoom(z)}>
                {z}배
              </button>
            ))}
          </div>
          <div className="flex gap-[8px]">
            <button type="button" aria-pressed={bright} className={ctl(bright)} onClick={toggleBright}>
              <SunIcon className="size-[22px]" />
              밝게
            </button>
            <button type="button" aria-pressed={paused} className={ctl(paused)} onClick={togglePause}>
              <PauseIcon className="size-[22px]" />
              {paused ? '다시 보기' : '멈추기'}
            </button>
          </div>
        </div>
      ) : null}

      <div className="mt-auto flex flex-col gap-[12px]">
        {status === 'idle' || status === 'starting' ? (
          <BigButton onClick={start} icon={<CameraIcon className="size-[28px] shrink-0" />}>
            {status === 'starting' ? '카메라 켜는 중…' : '카메라 켜기'}
          </BigButton>
        ) : null}
        {status === 'denied' ? (
          <BigButton onClick={start} icon={<MagnifierIcon className="size-[28px] shrink-0" />}>
            다시 해보기
          </BigButton>
        ) : null}
        <BigButton variant="secondary" href="/">
          처음으로
        </BigButton>
      </div>
    </section>
  );
}
