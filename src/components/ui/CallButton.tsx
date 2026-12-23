import { bigButtonClass } from '@/components/ui/BigButton';
import { PhoneIcon } from '@/components/ui/icons';

type Props = {
  /** 누구에게 거는지. 예) "국민연금공단", "딸 민지" */
  to: string;
  phone: string;
  /** 버튼 글자. 기본 "전화 걸기" */
  label?: string;
  onCall?: () => void;
};

/** tel: 링크를 쓰는 전화 버튼. 앱은 통화가 됐는지 알 수 없으므로, 누른 뒤 결과는 따로 묻는다. */
export function CallButton({ to, phone, label = '전화 걸기', onCall }: Props) {
  const digits = phone.replace(/[^0-9]/g, '');
  return (
    <a href={`tel:${digits}`} onClick={onCall} aria-label={`${label}. ${to}, ${phone}`} className={bigButtonClass('call', 'py-[18px]')}>
      <span className="chip size-[52px] bg-white text-call">
        <PhoneIcon className="size-[26px]" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-button font-bold leading-snug tracking-[-0.02em]">{label}</span>
        <span className="text-body-sm leading-snug text-white/85">{to}</span>
        {/* 휴대폰 번호처럼 긴 번호는 한 단계 작게 (버튼 밖으로 넘치지 않게) */}
        <span className={`mt-[2px] font-extrabold tabular-nums ${digits.length > 8 ? 'text-button' : 'text-number tracking-[0.02em]'}`}>
          {phone}
        </span>
      </span>
    </a>
  );
}
