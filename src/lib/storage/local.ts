import type { z } from 'zod';

/**
 * localStorage를 안전하게 읽고 쓰는 공통 도구.
 * 각 기능의 api/ 폴더가 이것만 써서 저장한다(나중에 서버로 바꿀 때 api/만 고치면 되게).
 */

export function getStore(): Storage | null {
  try {
    return typeof window === 'undefined' ? null : window.localStorage;
  } catch {
    // 사파리 개인정보 보호 모드 등에서는 접근 자체가 막힐 수 있다.
    return null;
  }
}

/** 스키마에 맞지 않거나 깨진 값이면 지우고 null */
export function readJson<T>(key: string, schema: z.ZodType<T>): T | null {
  const store = getStore();
  if (!store) return null;
  try {
    const raw = store.getItem(key);
    if (raw === null) return null;
    const parsed = schema.safeParse(JSON.parse(raw));
    if (parsed.success) return parsed.data;
  } catch {
    // JSON이 깨진 경우: 아래에서 지운다.
  }
  store.removeItem(key);
  return null;
}

export function writeJson(key: string, value: unknown): void {
  try {
    getStore()?.setItem(key, JSON.stringify(value));
  } catch {
    // 저장 공간이 가득 찬 경우 등. 앱 사용은 계속되어야 한다.
  }
}

export function removeKey(key: string): void {
  try {
    getStore()?.removeItem(key);
  } catch {
    // 무시
  }
}

export function hasKey(key: string): boolean {
  try {
    return getStore()?.getItem(key) != null;
  } catch {
    return false;
  }
}
