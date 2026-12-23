import { ReplayButton } from '@/components/screen/ReplayButton';
import { bigButtonClass } from '@/components/ui/BigButton';
import { CallButton } from '@/components/ui/CallButton';
import { StopIcon, WarnIcon } from '@/components/ui/icons';


/**
 * 이미 눌렀어요 (PLAN.md 5-5)
 * - AI를 부르지 않는다. 저장값도 읽지 않는다.
 * - 자바스크립트 없이도, 인터넷이 끊겨도(서비스 워커 캐시) 보여야 한다.
 *   그래서 고르는 동작을 #주소와 CSS :target으로만 만든다.
 * - 긴급 안내는 모든 말투에서 표준어로 쓴다.
 */
const QUESTION = '돈을 보내셨어요?';

export function EmergencyScreen() {
  return (
    <section className="flex flex-1 flex-col gap-6" aria-labelledby="emergency-question">
      <div className="flex flex-col gap-3">
        <p className="flex items-center gap-[6px] self-start rounded-full bg-danger px-[14px] py-[4px] text-body-sm font-bold text-white">
          <WarnIcon className="size-[20px]" />
          긴급 안내
        </p>
        <p className="text-body">괜찮아요. 지금부터 하나씩 하시면 돼요.</p>
        <h1 id="emergency-question" className="text-question font-extrabold leading-tight tracking-[-0.03em]">
          {QUESTION}
        </h1>
        <ReplayButton text={`괜찮아요. 지금부터 하나씩 하시면 돼요. ${QUESTION}`} />
      </div>

      <div className="flex flex-col gap-4">
        <a href="#sent" className={bigButtonClass('primary')}>
          <span className="text-button font-bold leading-snug">네, 보냈어요</span>
        </a>
        <a href="#not-sent" className={bigButtonClass('secondary')}>
          <span className="text-button font-bold leading-snug">아니에요</span>
        </a>
      </div>

      {/* :target 일 때만 보인다 */}
      <div id="sent" className="hidden scroll-mt-4 flex-col gap-4 target:flex">
        <div role="alert" className="flex flex-col gap-3 notice-danger p-[18px]">
          <p className="flex items-center gap-[10px] text-question font-extrabold leading-tight">
            <StopIcon className="size-[40px] shrink-0" />
            지금 바로 112에 전화하세요.
          </p>
          <p className="text-body font-semibold text-ink">보낸 은행에도 전화해서 막아 달라고 하세요.</p>
        </div>
        <CallButton to="경찰" phone="112" label="112에 전화 걸기" />
        <ReplayButton text="지금 바로 112에 전화하세요. 보낸 은행에도 전화해서 막아 달라고 하세요." />
      </div>

      <div id="not-sent" className="hidden scroll-mt-4 flex-col gap-4 target:flex">
        <div role="alert" className="flex flex-col gap-3 notice-warn p-[18px]">
          <p className="flex items-center gap-[10px] text-question font-extrabold leading-tight">
            <WarnIcon className="size-[40px] shrink-0" />
            더 누르거나 적지 마세요.
          </p>
          <p className="text-body font-semibold text-ink">118에 전화해서 물어보세요.</p>
        </div>
        <CallButton to="한국인터넷진흥원 (의심 문자 상담)" phone="118" label="118에 전화 걸기" />
        <ReplayButton text="더 누르거나 적지 마세요. 118에 전화해서 물어보세요." />
      </div>
    </section>
  );
}
