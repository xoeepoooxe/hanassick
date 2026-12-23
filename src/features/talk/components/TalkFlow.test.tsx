import { act, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it } from 'vitest';
import { renderApp, routerPush } from '@/test/utils';
import { TalkFlow } from '@/features/talk/components/TalkFlow';
import { rememberSpoken } from '@/features/voice/lib/lastSpoken';
import { STORAGE_KEYS } from '@/lib/storage/keys';

type Handler = ((e: unknown) => void) | null;

/** 브라우저 음성 인식 흉내 */
class FakeRecognition {
  static last: FakeRecognition | null = null;
  lang = '';
  interimResults = false;
  continuous = false;
  maxAlternatives = 1;
  onresult: Handler = null;
  onerror: Handler = null;
  onend: (() => void) | null = null;
  start() {
    FakeRecognition.last = this;
  }
  stop() {
    this.onend?.();
  }
  abort() {}
  say(text: string) {
    const result = Object.assign([{ transcript: text }], { isFinal: true });
    this.onresult?.({ results: [result] });
    this.onend?.();
  }
}

afterEach(() => {
  delete (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
  routerPush.mockClear();
});

const type = async (text: string) => {
  await userEvent.type(await screen.findByRole('textbox'), text);
  await userEvent.click(screen.getByRole('button', { name: '다 적었어요' }));
};

describe('말하기: 음성 인식이 없는 브라우저', () => {
  it('글로 쓰기 칸을 열고 자판 마이크를 안내한다', async () => {
    renderApp(<TalkFlow />);
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('어떤 일인지 적어주세요');
    expect(screen.getAllByText(/자판의 마이크를 누르고 말씀하셔도 돼요/).length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: /말로 할게요/ })).not.toBeInTheDocument();
  });

  it('연금 → 연금 안내로 간다', async () => {
    renderApp(<TalkFlow />);
    await type('나 연금 얼마 나와?');
    expect(routerPush).toHaveBeenCalledWith('/guide/pension');
  });

  it('긴급은 확인 없이 바로 긴급 안내로', async () => {
    renderApp(<TalkFlow />);
    await type('돈 보냈어');
    expect(routerPush).toHaveBeenCalledWith('/emergency');
  });

  it('이거 뭐야는 네/아니에요로 확인한다', async () => {
    renderApp(<TalkFlow />);
    await type('이상한 문자가 왔어');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('우편물이나 문자가 무슨 내용인지 궁금하세요?');
    expect(screen.getByRole('link', { name: '네, 맞아요' })).toHaveAttribute('href', '/explain');
  });

  it('못 알아들으면 도움 고르기를 보여준다', async () => {
    renderApp(<TalkFlow />);
    await type('오늘 날씨 어때');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('제가 잘 못 알아들었어요');
    expect(screen.getByText(/오늘 날씨 어때/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /연금/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /건강보험/ })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /달력/ })).toHaveAttribute('href', '/calendar');
    expect(screen.getByRole('link', { name: /우편물·문자/ })).toHaveAttribute('href', '/explain');
  });

  it('몸이 위급하면 확인 없이 119 전화 버튼을 보여준다', async () => {
    renderApp(<TalkFlow />);
    await type('가슴이 아파');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('지금 119에 전화하세요');
    expect(screen.getByRole('link', { name: /119/ })).toHaveAttribute('href', 'tel:119');
  });

  it('일정은 들은 말을 들고 달력으로 간다', async () => {
    renderApp(<TalkFlow />);
    await type('화요일 10시에 치과 가');
    expect(routerPush).toHaveBeenCalledWith(`/calendar?q=${encodeURIComponent('화요일 10시에 치과 가')}`);
  });

  it('대신 전화는 아직 못 한다고 하고, 번호 없이 전화 화면만 열어준다', async () => {
    renderApp(<TalkFlow />);
    await type('병원에 예약해줘');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('아직 대신 전화는 못 해요');
    await userEvent.click(screen.getByRole('button', { name: '네' }));
    expect(screen.getByRole('link', { name: /전화 화면 열기/ })).toHaveAttribute('href', 'tel:');
  });

  it('수상한 전화는 확인 없이 끊으라는 화면으로 간다', async () => {
    renderApp(<TalkFlow />);
    await type('검찰이라고 전화가 왔어');
    expect(routerPush).toHaveBeenCalledWith('/scam-call');
  });

  it('약, 안부, 돋보기는 각 화면으로 간다', async () => {
    renderApp(<TalkFlow />);
    await type('약 먹었나');
    expect(routerPush).toHaveBeenCalledWith('/medicine');
  });

  it('"아들한테 전화"는 아들만 보여준다', async () => {
    localStorage.setItem(
      STORAGE_KEYS.settings,
      JSON.stringify({
        dialect: 'standard', textScale: 1, soundOn: true,
        children: [{ name: '딸 민지', phone: '010-1234-5678' }, { name: '큰아들', phone: '010-2222-3333' }],
      }),
    );
    renderApp(<TalkFlow />);
    await type('아들한테 전화해줘');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('큰아들에게 전화할까요?');
    expect(screen.getByRole('link', { name: /큰아들에게 전화/ })).toHaveAttribute('href', 'tel:01022223333');
    expect(screen.queryByRole('link', { name: /민지/ })).not.toBeInTheDocument();
  });

  it('"아까 뭐라고 했지"에는 마지막 안내를 다시 보여준다', async () => {
    rememberSpoken('국민연금공단에 전화해 보세요.', '/guide/pension');
    renderApp(<TalkFlow />);
    await type('아까 뭐라고 했지');
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('방금 이렇게 말씀드렸어요.');
    expect(screen.getByText('국민연금공단에 전화해 보세요.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: '그 화면으로 가기' })).toHaveAttribute('href', '/guide/pension');
  });

  it('빈 칸으로 보내면 알려준다', async () => {
    renderApp(<TalkFlow />);
    await userEvent.click(await screen.findByRole('button', { name: '다 적었어요' }));
    expect(screen.getByRole('alert')).toHaveTextContent('아직 적은 글이 없어요');
  });
});

describe('말하기: 음성 인식이 있는 브라우저', () => {
  it('처음에는 목소리가 외부로 갈 수 있다고 알려준다', async () => {
    (window as unknown as Record<string, unknown>).webkitSpeechRecognition = FakeRecognition;
    renderApp(<TalkFlow />);
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('말로 하시기 전에 알려드려요');
    await userEvent.click(screen.getByRole('button', { name: '알겠어요' }));
    expect(localStorage.getItem(STORAGE_KEYS.voiceNotice)).toBe('1');
    expect(screen.getByRole('button', { name: /눌러서 말하기/ })).toBeInTheDocument();
  });

  it('"나 연금 얼마 나와?"라고 말하면 연금 확인 질문으로 간다 (2단계 완료 기준)', async () => {
    (window as unknown as Record<string, unknown>).webkitSpeechRecognition = FakeRecognition;
    localStorage.setItem(STORAGE_KEYS.voiceNotice, '1');
    renderApp(<TalkFlow />);
    await userEvent.click(await screen.findByRole('button', { name: /눌러서 말하기/ }));
    expect(screen.getByRole('button', { name: /듣고 있어요/ })).toHaveAttribute('aria-pressed', 'true');
    act(() => FakeRecognition.last!.say('나 연금 얼마 나와?'));
    expect(routerPush).toHaveBeenCalledWith('/guide/pension');
    expect(JSON.parse(localStorage.getItem(STORAGE_KEYS.progress)!)).toMatchObject({ topic: 'pension', step: 'confirm' });
  });

  it('마이크 권한을 거절하면 글로 받는다', async () => {
    (window as unknown as Record<string, unknown>).webkitSpeechRecognition = FakeRecognition;
    localStorage.setItem(STORAGE_KEYS.voiceNotice, '1');
    renderApp(<TalkFlow />);
    await userEvent.click(await screen.findByRole('button', { name: /눌러서 말하기/ }));
    act(() => FakeRecognition.last!.onerror?.({ error: 'not-allowed' }));
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('어떤 일인지 적어주세요');
    expect(screen.getByText(/잘못하신 거 아니에요/)).toBeInTheDocument();
  });
});
