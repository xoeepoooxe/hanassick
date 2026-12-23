'use client';

import { useState, type FormEvent } from 'react';
import { StepScreen } from '@/components/screen/StepScreen';
import { BigButton } from '@/components/ui/BigButton';
import { SuccessMark } from '@/components/ui/SuccessMark';
import { InfoIcon } from '@/components/ui/icons';
import { DIALECT_LABEL } from '@/features/dialect/lib/messages';
import { DIALECTS, type Dialect } from '@/features/dialect/types';
import { phoneSchema, MAX_CHILDREN, type Child } from '@/features/family/types';
import { useSettings } from '@/features/settings/queries/useSettings';
import { TEXT_SCALES, type TextScale } from '@/features/settings/types';

const SCALE_LABEL: Record<TextScale, string> = {
  1: '보통',
  1.25: '크게',
  1.5: '아주 크게',
};

const optionClass = (on: boolean) =>
  `flex min-h-16 cursor-pointer items-center gap-4 rounded-[18px] border-[2px] px-[16px] py-3 transition-colors has-[:focus-visible]:outline-[4px] has-[:focus-visible]:outline-focus ${
    on ? 'border-brand bg-brand-soft' : 'border-transparent bg-soft'
  }`;

const inputClass = 'field mt-2 min-h-16 px-[16px]';

/** 자녀가 처음 설정을 도와줄 때 쓰는 화면. */
export function SettingsForm({ needChild }: { needChild: boolean }) {
  const { settings, save } = useSettings();

  const [rows, setRows] = useState<Child[]>(
    settings.children.length ? settings.children : [{ name: '', phone: '' }],
  );
  const setRow = (i: number, patch: Partial<Child>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const [textScale, setTextScale] = useState<TextScale>(settings.textScale);
  const [dialect, setDialect] = useState<Dialect>(settings.dialect);
  const [soundOn, setSoundOn] = useState(settings.soundOn);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  // 번호가 없어서 들어왔다가 넣었으면, 다 됐다는 화면을 따로 보여준다(홈으로 바로 넘기지 않는다).
  const [doneScreen, setDoneScreen] = useState(false);

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSaved(false);

    const children: Child[] = [];
    for (const [i, row] of rows.entries()) {
      const trimmedName = row.name.trim();
      const trimmedPhone = row.phone.trim();
      if (!trimmedName && !trimmedPhone) continue; // 빈 칸은 건너뛴다
      const who = rows.length > 1 ? `${i + 1}번째 자녀: ` : '';
      if (!trimmedName) return setError(`${who}부르는 이름을 적어주세요.`);
      if (trimmedName.length > 20) return setError(`${who}이름은 20자까지 적을 수 있어요.`);
      const parsed = phoneSchema.safeParse(trimmedPhone);
      if (!parsed.success) return setError(`${who}전화번호를 다시 확인해주세요. 예) 010-1234-5678`);
      children.push({ name: trimmedName, phone: parsed.data });
    }

    setError(null);
    save({ ...settings, textScale, dialect, soundOn, children });
    setSaved(true);
    if (needChild && children.length) setDoneScreen(true);
  };

  if (doneScreen) {
    const names = settings.children.map((c) => c.name).join(', ');
    return (
      <StepScreen
        label="자녀용 설정"
        icon={<SuccessMark />}
        question="저장했어요."
        speechExtra={`이제 자녀에게 전화를 누르면 ${names}에게 걸려요.`}
        answers={[
          <BigButton key="home" href="/">
            처음으로
          </BigButton>,
          <BigButton key="more" variant="secondary" onClick={() => setDoneScreen(false)}>
            다른 설정도 볼게요
          </BigButton>,
        ]}
      >
        <p className="text-body">
          이제 <strong>자녀에게 전화</strong>를 누르면 <strong>{names}</strong>에게 걸려요.
        </p>
      </StepScreen>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-1 flex-col gap-8" noValidate>
      <div className="flex flex-col gap-3">
        <p className="self-start text-body-sm font-bold text-brand-ink">자녀용 설정</p>
        <h1 className="text-question font-extrabold leading-tight">처음 한 번만 도와주세요</h1>
        <p className="text-body-sm text-ink-soft">
          이 설정은 이 휴대폰에만 저장돼요. 서버로 보내지 않아요.
        </p>
        <p className="text-body-sm text-ink-soft">
          달력 일정도 이 휴대폰에만 있어요. 휴대폰을 바꾸거나 앱을 지우면 사라질 수 있어요.
        </p>
      </div>

      {needChild && settings.children.length === 0 ? (
        <p role="status" className="rise flex gap-3 notice-info p-[18px] text-body">
          <InfoIcon className="mt-1 size-[26px] shrink-0 text-brand-ink" />
          <span>
            자녀 전화번호가 아직 없어요. <strong>자녀분께 이 화면을 보여주세요.</strong>
          </span>
        </p>
      ) : null}

      <fieldset className="flex flex-col gap-5">
        <legend className="mb-3 text-title font-extrabold">막혔을 때 연락할 자녀</legend>
        <p className="-mt-2 text-body-sm text-ink-soft">{MAX_CHILDREN}명까지 넣을 수 있어요. 이름에 “딸”, “아들”을 넣으면 “아들한테 전화해줘”라고 말해도 알아들어요.</p>
        {rows.map((row, i) => (
          <div key={i} className={`flex flex-col gap-5 ${rows.length > 1 ? 'card p-[16px]' : ''}`}>
            {rows.length > 1 ? (
              <div className="flex items-center justify-between">
                <span className="text-body font-extrabold">{i + 1}번째 자녀</span>
                <button
                  type="button"
                  onClick={() => setRows(rows.filter((_, j) => j !== i))}
                  className="min-h-16 rounded-full px-[14px] text-body-sm font-bold text-danger underline underline-offset-4 focus-ring"
                >
                  빼기
                </button>
              </div>
            ) : null}
            <label className="block text-body font-bold">
              부르는 이름
              <span className="block text-body-sm font-normal text-ink-soft">예) 딸 민지, 큰아들</span>
              <input className={inputClass} value={row.name} onChange={(e) => setRow(i, { name: e.target.value })} autoComplete="off" maxLength={20} />
            </label>
            <label className="block text-body font-bold">
              전화번호
              <span className="block text-body-sm font-normal text-ink-soft">예) 010-1234-5678</span>
              <input
                className={inputClass}
                value={row.phone}
                onChange={(e) => setRow(i, { phone: e.target.value })}
                type="tel"
                inputMode="tel"
                autoComplete="off"
              />
            </label>
          </div>
        ))}
        {rows.length < MAX_CHILDREN ? (
          <button
            type="button"
            onClick={() => setRows([...rows, { name: '', phone: '' }])}
            className="min-h-16 rounded-[18px] border-[2px] border-dashed border-line text-body font-bold text-ink-soft hover:bg-soft focus-ring"
          >
            + 한 명 더 넣기
          </button>
        ) : null}
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-title font-extrabold">글자 크기</legend>
        {TEXT_SCALES.map((scale) => (
          <label
            key={scale}
            className={optionClass(textScale === scale)}
          >
            <input
              type="radio"
              name="textScale"
              value={scale}
              checked={textScale === scale}
              onChange={() => setTextScale(scale)}
              className="size-7 accent-brand"
            />
            <span className="font-bold" style={{ fontSize: `${1.375 * scale}rem` }}>
              {SCALE_LABEL[scale]}
            </span>
          </label>
        ))}
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-title font-extrabold">말투</legend>
        {DIALECTS.map((d) => (
          <label key={d} className={optionClass(dialect === d)}>
            <input type="radio" name="dialect" value={d} checked={dialect === d} onChange={() => setDialect(d)} className="size-7 accent-brand" />
            <span className="font-bold">{DIALECT_LABEL[d]}</span>
          </label>
        ))}
      </fieldset>

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 text-title font-extrabold">소리로 읽어주기</legend>
        {([true, false] as const).map((on) => (
          <label key={String(on)} className={optionClass(soundOn === on)}>
            <input type="radio" name="soundOn" checked={soundOn === on} onChange={() => setSoundOn(on)} className="size-7 accent-brand" />
            <span className="font-bold">{on ? '켜기' : '끄기'}</span>
          </label>
        ))}
        <p className="text-body-sm text-ink-soft">꺼도 “다시 듣기”를 누르면 읽어드려요.</p>
      </fieldset>

      <div className="mt-auto flex flex-col gap-3" aria-live="polite">
        {error ? (
          <p role="alert" className="rise notice-danger p-[16px] text-body font-bold">
            ⚠ {error}
          </p>
        ) : null}
        {saved ? (
          <p className="rise flex items-center gap-[12px] tint p-[16px] text-body font-bold">
            <SuccessMark size={40} />
            저장했어요.
          </p>
        ) : null}
        <button
          type="submit"
          className="min-h-16 w-full rounded-[20px] bg-brand px-6 py-4 text-button font-bold text-white pressable focus-ring"
        >
          저장하기
        </button>
      </div>
    </form>
  );
}
