import { afterEach, describe, expect, it, vi } from 'vitest';
import { createHttpExplainService } from '@/features/explain/api/explainService';

const service = createHttpExplainService('http://api.test');

function mockFetch(status: number, body: unknown) {
  const fn = vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }));
  vi.stubGlobal('fetch', fn);
  return fn;
}

afterEach(() => vi.unstubAllGlobals());

describe('서버로 묻는 explainService', () => {
  it('POST /explain 으로 보내고 결과를 돌려준다', async () => {
    const fetch = mockFetch(200, { kind: 'message', verdict: 'check', reason: '모름', nextAction: '공식 번호로' });
    const r = await service.explain({ kind: 'text', text: '택배 반송' });
    expect(r).toEqual({ kind: 'message', verdict: 'check', reason: '모름', nextAction: '공식 번호로' });
    const [url, init] = fetch.mock.calls[0];
    expect(url).toBe('http://api.test/explain');
    expect(JSON.parse(init.body)).toEqual({ kind: 'text', text: '택배 반송' });
  });

  it('서버가 check라고 해도 글에 위험 신호가 있으면 danger', async () => {
    mockFetch(200, { kind: 'message', verdict: 'check', reason: '모름', nextAction: 'x' });
    const r = await service.explain({ kind: 'text', text: '인증번호 알려주세요' });
    expect(r).toMatchObject({ verdict: 'danger' });
  });

  it('모양이 틀린 응답은 예외 (화면은 실패 문구)', async () => {
    mockFetch(200, { kind: 'message', verdict: 'safe', reason: '안전해요', nextAction: 'x' });
    await expect(service.explain({ kind: 'text', text: 'a' })).rejects.toThrow();
  });

  it('서버 오류(503 등)는 예외', async () => {
    mockFetch(503, { detail: 'ai_unavailable' });
    await expect(service.explain({ kind: 'text', text: 'a' })).rejects.toMatchObject({ status: 503 });
  });
});
