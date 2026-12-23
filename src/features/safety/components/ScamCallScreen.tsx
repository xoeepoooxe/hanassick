import Link from 'next/link';
import { ReplayButton } from '@/components/screen/ReplayButton';
import { bigButtonClass } from '@/components/ui/BigButton';
import { CallButton } from '@/components/ui/CallButton';
import { ShieldIcon, StopIcon } from '@/components/ui/icons';


/**
 * 수상한 전화 (PLAN.md 5-10)
 * - 긴급 안내처럼 AI를 부르지 않고, 저장값도 읽지 않고, 인터넷 없이도 보인다.
 * - "안전해요"라고 하지 않는다. 공식 번호만 쓴다.
 * - 모든 말투에서 표준어로 쓴다.
 */
const HEAD = '지금 전화를 끊으세요.';
const POINTS = [
  '검찰, 경찰, 금융감독원은 전화로 돈을 보내라고 하지 않아요.',
  '앱을 깔라고 하거나 인증번호를 물으면 대답하지 마세요.',
  '가족이 다쳤다거나 잡혀 있다고 하면, 끊고 가족에게 직접 전화하세요.',
];
const SPEECH = `${HEAD} 끊어도 괜찮아요. 진짜 기관이면 다시 연락이 와요. ${POINTS.join(' ')}`;

export function ScamCallScreen() {
  return (
    <section className="flex flex-1 flex-col gap-6" aria-labelledby="scam-title">
      <div className="flex flex-col gap-3">
        <p className="flex items-center gap-[6px] self-start rounded-full bg-danger px-[14px] py-[4px] text-body-sm font-bold text-white">
          <ShieldIcon className="size-[20px]" />
          수상한 전화
        </p>
        <h1 id="scam-title" className="flex items-center gap-[10px] text-question font-extrabold leading-tight tracking-[-0.03em]">
          <StopIcon className="size-[40px] shrink-0 text-danger" />
          {HEAD}
        </h1>
        <p className="text-body">끊어도 괜찮아요. 진짜 기관이면 다시 연락이 와요.</p>
        <ReplayButton text={SPEECH} />
      </div>

      <ul className="flex flex-col gap-3 notice-warn p-[18px]">
        {POINTS.map((p) => (
          <li key={p} className="flex gap-[10px] text-body font-semibold text-ink">
            <span aria-hidden="true" className="font-extrabold text-warn">
              •
            </span>
            {p}
          </li>
        ))}
      </ul>

      <div className="mt-auto flex flex-col gap-4">
        <CallButton to="경찰 (보이스피싱 신고)" phone="112" label="112에 신고하기" />
        <Link href="/call-child" className={bigButtonClass('secondary')}>
          <span className="text-button font-bold leading-snug">자녀에게 물어보기</span>
        </Link>
        <Link href="/emergency" className={bigButtonClass('secondary')}>
          <span className="flex flex-col">
            <span className="text-button font-bold leading-snug">이미 돈을 보냈어요</span>
            <span className="text-body-sm leading-snug text-ink-soft">긴급 안내로 가요</span>
          </span>
        </Link>
      </div>
    </section>
  );
}
