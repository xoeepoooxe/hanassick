import { afterEach, describe, expect, it, vi } from 'vitest';
import { classifyByServer, toIntent } from '@/features/intent/api/classifyService';

afterEach(() => vi.unstubAllGlobals());

function mockFetch(status: number, body: unknown) {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(JSON.stringify(body), { status })));
}

describe('AI 용건 분류', () => {
  it('연금·건강보험·세금은 topic으로', () => {
    expect(toIntent('pension')).toEqual({ kind: 'topic', topic: 'pension' });
    expect(toIntent('health')).toEqual({ kind: 'topic', topic: 'health' });
    expect(toIntent('scamCall')).toEqual({ kind: 'scamCall' });
  });

  it('서버 답을 Intent로', async () => {
    mockFetch(200, { intent: 'medicine' });
    expect(await classifyByServer('그 알약', undefined, 'http://api.test')).toEqual({ kind: 'medicine' });
  });

  it('모르면 null', async () => {
    mockFetch(200, { intent: null });
    expect(await classifyByServer('음', undefined, 'http://api.test')).toBeNull();
  });

  it('실패해도 null (화면은 못 알아들었어요)', async () => {
    mockFetch(503, { detail: 'ai_unavailable' });
    expect(await classifyByServer('음', undefined, 'http://api.test')).toBeNull();
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('network')));
    expect(await classifyByServer('음', undefined, 'http://api.test')).toBeNull();
  });
});
