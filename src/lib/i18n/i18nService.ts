import {
  TRANSLATIONS,
  t,
  tActor,
  tCategory,
  tPaymentMethod,
  tPaymentStatus,
  tUnit,
  type Language,
  type TranslationKey,
} from './translations';

export const LANGUAGE_STORAGE_KEY = 'olivagai_language_v1';
const LEGACY_WORKSPACE_STORAGE_KEY = 'olivagai_workspace_state_v2';

export const SUPPORTED_LANGUAGES: readonly Language[] = ['en', 'ta'] as const;

export function isSupportedLanguage(value: unknown): value is Language {
  return value === 'en' || value === 'ta';
}

export function readPersistedLanguage(): Language {
  if (typeof window === 'undefined') return 'en';
  try {
    const direct = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (isSupportedLanguage(direct)) {
      return direct;
    }
    const legacyRaw = window.localStorage.getItem(LEGACY_WORKSPACE_STORAGE_KEY);
    if (legacyRaw) {
      const parsed = JSON.parse(legacyRaw) as { language?: unknown };
      if (isSupportedLanguage(parsed?.language)) {
        return parsed.language;
      }
    }
  } catch {
    // Ignore localStorage access/parse failures
  }
  return 'en';
}

export function writePersistedLanguage(language: Language): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // Ignore storage quota / privacy mode failures
  }
}

export function getNextLanguage(current: Language): Language {
  return current === 'en' ? 'ta' : 'en';
}

export function translate(language: Language, key: TranslationKey): string {
  return t(language, key);
}

export {
  TRANSLATIONS,
  t,
  tActor,
  tCategory,
  tPaymentMethod,
  tPaymentStatus,
  tUnit,
  type Language,
  type TranslationKey,
};
