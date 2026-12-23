import { Hydrated } from '@/components/layout/Hydrated';
import { HelpMenu } from '@/features/home/components/HelpMenu';

/** 뭘 할 수 있어요? → 도움 고르기 */
export function HelpScreen() {
  return (
    <section className="flex flex-1 flex-col gap-[20px]" aria-labelledby="help-title">
      <div className="flex flex-col gap-[10px]">
        <p className="text-body-sm font-bold text-brand-ink">도움 고르기</p>
        <h1 id="help-title" className="text-question font-extrabold leading-tight tracking-[-0.03em]">
          무엇을 도와드릴까요?
        </h1>
        <p className="text-body text-ink-soft">아래에서 고르시거나, 말하기로 편하게 말씀하세요.</p>
      </div>
      <Hydrated>
        <HelpMenu />
      </Hydrated>
    </section>
  );
}
