import type { components, paths } from '@/lib/api/schema';

/**
 * 하나씩 API 서버를 부르는 얇은 도구.
 * 요청·응답 타입은 서버가 만든 설명서(server/openapi.json)에서 자동으로 만든 schema.d.ts를 쓴다.
 * 서버 모양이 바뀌면 `npm run api:types`를 다시 돌리면 타입 오류로 바로 알 수 있다.
 */

export type ApiSchemas = components['schemas'];

/** 서버 주소. 비어 있으면 서버 없이 체험판(mock)으로 동작한다. 빌드할 때 값이 박힌다. */
export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? '';

type PostPath = { [P in keyof paths]: paths[P] extends { post: object } ? P : never }[keyof paths];
type Body<P extends PostPath> = paths[P]['post'] extends { requestBody: { content: { 'application/json': infer B } } } ? B : never;
type Ok<P extends PostPath> = paths[P]['post'] extends { responses: { 200: { content: { 'application/json': infer R } } } } ? R : never;

/** 서버가 200이 아닌 답을 줬다. 429(너무 자주), 503(AI 연결 실패), 422(모양이 틀림) 등 */
export class ApiError extends Error {
  constructor(public readonly status: number) {
    super(`API ${status}`);
    this.name = 'ApiError';
  }
}

export async function apiPost<P extends PostPath>(
  path: P,
  body: Body<P>,
  { signal, baseUrl = API_URL }: { signal?: AbortSignal; baseUrl?: string } = {},
): Promise<Ok<P>> {
  const res = await fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });
  if (!res.ok) throw new ApiError(res.status);
  return (await res.json()) as Ok<P>;
}
