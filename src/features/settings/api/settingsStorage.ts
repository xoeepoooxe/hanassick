import { DEFAULT_SETTINGS, settingsSchema, type Settings } from '@/features/settings/types';
import { STORAGE_KEYS } from '@/lib/storage/keys';
import { hasKey, readJson, writeJson } from '@/lib/storage/local';

export function readSettings(): Settings {
  return readJson(STORAGE_KEYS.settings, settingsSchema) ?? DEFAULT_SETTINGS;
}

/** 처음 실행인지(말투를 아직 안 골랐는지) 알기 위해 쓴다. */
export function hasStoredSettings(): boolean {
  return hasKey(STORAGE_KEYS.settings) && readJson(STORAGE_KEYS.settings, settingsSchema) !== null;
}

export function writeSettings(settings: Settings): void {
  writeJson(STORAGE_KEYS.settings, settings);
}
