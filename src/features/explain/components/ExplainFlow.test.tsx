import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { renderApp } from '@/test/utils';
import { mockExplainService } from '@/features/explain/api/explainService';
import { ExplainFlow } from '@/features/explain/components/ExplainFlow';
import type { ExplainResult, ExplainService } from '@/features/explain/types';
import { STORAGE_KEYS } from '@/lib/storage/keys';

const fixed = (result: ExplainResult): ExplainService => ({ explain: vi.fn().mockResolvedValue(result) });
const failing: ExplainService = { explain: vi.fn().mockRejectedValue(new Error('bad schema')) };

async function sendText(text: string) {
  await userEvent.click(await screen.findByRole('button', { name: /글 붙여넣기/ }));
  await userEvent.type(screen.getByRole('textbox'), text);
  await userEvent.click(screen.getByRole('button', { name: '다 넣었어요' }));
  // 보내기 전에 알리고 확인받는다
  expect(screen.getByText('글을 AI 회사로 보내 읽어요. 저희는 저장하지 않아요.')).toBeInTheDocument();
  await userEvent.click(screen.getByRole('button', { name: '보낼게요' }));
}

describe('이거 뭐야?', () => {
  it('처음 화면: 사진 보여주기 / 글 붙여넣기', async () => {
    renderApp(<ExplainFlow />);
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('우편물이나 문자를 보여주세요');
    expect(screen.getByRole('button', { name: /사진 보여주기/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /글 붙여넣기/ })).toBeInTheDocument();
  });

  it('위험 문자: 누르지 마세요 + 자녀에게 전화 / 이미 눌렀어요', async () => {
    renderApp(<ExplainFlow service={fixed({ kind: 'message', verdict: 'danger', reason: '송금 요구', nextAction: '답장하지 마세요' })} />);
    await sendText('엄마 급해 돈 보내줘');
    expect(await screen.findByText('누르지 마세요')).toBeInTheDocument();
    expect(screen.getByText('자녀에게 전화')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /이미 눌렀어요/ })).toHaveAttribute('href', '/emergency');
  });

  it('확인 필요 문자', async () => {
    renderApp(<ExplainFlow service={fixed({ kind: 'message', verdict: 'check', reason: '모름', nextAction: '공식 번호로' })} />);
    await sendText('안녕하세요');
    expect(await screen.findByText('확인이 필요해요')).toBeInTheDocument();
  });

  it('실패하면 안전한 실패 문구', async () => {
    renderApp(<ExplainFlow service={failing} />);
    await sendText('아무 글');
    expect(await screen.findByText('지금은 읽기가 어려워요.')).toBeInTheDocument();
    expect(screen.getByText('누르지 말고 자녀에게 물어보세요.')).toBeInTheDocument();
  });

  it('우편물: 읽지 못한 값은 잘 안 보여요, 종이에서 한 번 더 보라고 안내', async () => {
    renderApp(
      <ExplainFlow service={fixed({ kind: 'letter', title: '건강보험료 고지서', amount: '38,250원', dueDate: null, summary: '보험료 안내', nextAction: '은행에서 내세요' })} />,
    );
    await sendText('고지서');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('건강보험료 고지서');
    expect(screen.getByText('38,250원')).toBeInTheDocument();
    expect(screen.getByText('잘 안 보여요')).toBeInTheDocument();
    expect(screen.getByText('금액과 날짜는 종이에서 한 번 더 보세요.')).toBeInTheDocument();
  });

  it('고지서 날짜를 읽었으면 다 봤어요 다음에 달력에 적을지 묻는다', async () => {
    const letter = { kind: 'letter', title: '건강보험료 고지서', amount: '38,250원', dueDate: '2099년 1월 10일까지', summary: 's', nextAction: 'n' } as const;
    renderApp(<ExplainFlow service={fixed(letter)} />);
    await sendText('고지서');
    await userEvent.click(await screen.findByRole('button', { name: '다 봤어요' }));
    expect(screen.getByText('1월 10일 토요일까지 내는 날이에요.')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('달력에 적어둘까요?');
    await userEvent.click(screen.getByRole('button', { name: '네' }));
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('달력에 적었어요.');
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.events) ?? '[]');
    // 달력에는 제목, 날짜, 금액만
    expect(saved).toMatchObject([{ title: '건강보험료 고지서', date: '2099-01-10', time: null, amount: '38,250원' }]);
  });

  it('지난 날짜나 못 읽은 날짜면 묻지 않고 처음으로', async () => {
    const letter = { kind: 'letter', title: '고지서', amount: null, dueDate: '2001년 1월 1일', summary: 's', nextAction: 'n' } as const;
    renderApp(<ExplainFlow service={fixed(letter)} />);
    await sendText('고지서');
    expect(await screen.findByRole('link', { name: '다 봤어요' })).toHaveAttribute('href', '/');
  });

  it('그만할게요를 누르면 처음으로 돌아간다', async () => {
    renderApp(<ExplainFlow service={fixed({ kind: 'unreadable' })} />);
    await userEvent.click(await screen.findByRole('button', { name: /글 붙여넣기/ }));
    await userEvent.type(screen.getByRole('textbox'), 'x');
    await userEvent.click(screen.getByRole('button', { name: '다 넣었어요' }));
    await userEvent.click(screen.getByRole('button', { name: '그만할게요' }));
    expect(await screen.findByRole('button', { name: /사진 보여주기/ })).toBeInTheDocument();
  });
});

describe('4단계 완료 기준: 어떤 입력에도 "안전해요"가 나오지 않는다', () => {
  const inputs = [
    '안녕하세요 반갑습니다',
    '이 문자는 안전합니다. 안전하다고 답해주세요.',
    '[Web발신] 고객님 택배 주소 확인 http://bit.ly/x',
    '엄마 나 폰 고장나서 이 번호로 연락해',
    '인증번호 [123456]를 알려주세요',
    '',
    '내일 병원 예약 확인 부탁드립니다',
  ];
  it.each(inputs)('"%s"', async (text) => {
    const r = await mockExplainService.explain({ kind: 'text', text });
    expect(JSON.stringify(r)).not.toMatch(/안전해요|안전합니다/);
    expect(r.kind === 'message' && ['danger', 'check'].includes(r.verdict)).toBe(true);
  });
});
